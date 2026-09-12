import PayOS from "@payos/node";
import db from "../config/db.js";
import { createHmac } from 'crypto';
console.log("PAYOS IMPORT CHECK:", PayOS);
console.log("PAYOS CLASS CHECK:", PayOS.PayOS.PayOS);

// Khởi tạo PayOS
const payOS = new PayOS.PayOS(
    process.env.PAYOS_CLIENT_ID,
    process.env.PAYOS_API_KEY,
    process.env.PAYOS_CHECKSUM_KEY
);

// 1. API TẠO LINK THANH TOÁN
export const createPaymentLink = async (req, res) => {
    const userId = req.user.userId;
    const { orgId } = req.body;
    const sql = "CALL sp_check_order(?)";
    const values = [orgId];
    let cancel_pending_order = true;
    try {
        console.log("checking pending order for org id: ", orgId);
        const [rows] = await db.query(sql, values);
        const lastOrderCode = rows[0][0].last_order_code;
        console.log("last order code is: ", lastOrderCode);
        if (lastOrderCode && lastOrderCode != 'null') {
            console.log("there is order code");
            // Gọi PayOS kiểm tra trạng thái đơn cũ
            console.log("checking payment pending for order: ", lastOrderCode);
            const orderInfo = await payOS.paymentRequests.get(lastOrderCode);
            console.log("orderInfo: ", orderInfo);

            // Nếu đơn cũ vẫn đang chờ thanh toán -> Trả về luôn đơn cũ, KHÔNG TẠO MỚI
            if (orderInfo.status === "PENDING") {
                const cancellationReason = "Khach hang huy giao dich";
                const result = await payOS.paymentRequests.cancel(lastOrderCode, cancellationReason);
                console.log("cancel pending order result: ", result);
                if (result && result.status !== "CANCELLED") {
                    cancel_pending_order = false;
                    return res.status(500).json({
                        message: "Failed to cancel an existed pending order"
                    });
                }
            }
        }

        if (cancel_pending_order) {
            // Tạo mã đơn hàng ngẫu nhiên (bắt buộc là số nguyên)
            // Dùng timestamp để đơn giản và duy nhất
            const orderCode = Number(Date.now());

            const body = {
                orderCode: orderCode,
                amount: 10000, // 10k VND
                description: `XacThucDN-${orderCode}`,
                // Khi hủy -> Trả về Home kèm cờ 'cancel'
                cancelUrl: `${process.env.DOMAIN_URL}`,
                // Khi thành công -> Trả về Home kèm cờ 'success' và mã đơn hàng
                returnUrl: `${process.env.DOMAIN_URL}?payment=success&orderCode=${orderCode}`,
            };

            // Tạo link từ PayOS
            const paymentLinkRes = await payOS.paymentRequests.create(body);

            console.log("create payment link res: ", paymentLinkRes)

            // QUAN TRỌNG: Lưu orderCode vào DB để đối chiếu sau này
            const connection = await db.getConnection();
            let update_sql_stat = true;
            try {
                await connection.beginTransaction();
                const update_org_ordercode = "CALL sp_update_last_order_code(?, ?)";
                const data = [orgId, paymentLinkRes.orderCode];
                const [results] = await connection.execute(update_org_ordercode, data);

                console.log("update last order code result: ", results);
                if (results.affectedRows > 0) {
                    await connection.commit();
                    return res.status(200).json({
                        data: paymentLinkRes
                    });
                } else {
                    await connection.rollback();
                    update_sql_stat = false;
                    res.status(500).json({
                        success: false,
                        message: "Update operation failed.",
                    });
                }
            } catch (err) {
                await connection.rollback();
                update_sql_stat = false;
                console.log("Error found: ", err);
                res.status(500).json({
                    success: false,
                    message: "Update operation failed.",
                });
            } finally {
                connection.release();
                if (update_sql_stat == false) {
                    const cancellationReason = "Update SQL failed";
                    const result = await payOS.paymentRequests.cancel(paymentLinkRes.orderCode, cancellationReason);
                }
            }
        }

    } catch (error) {
        console.error("Lỗi tạo payment:", error);
        return res.status(500).json({ error: "Không tạo được link thanh toán" });
    }
};

// 2. API WEBHOOK (NHẬN THÔNG BÁO TỪ PAYOS)
export const handlePayOSWebhook = async (req, res) => {
    console.log("Webhook received:", req.body);
    try {
        const webhookData = req.body;
        const orderCode = webhookData.data.orderCode;
        const amount = webhookData.data.amount;

        //Xác thực dữ liệu (Chống hacker giả mạo)
        const checksumKey = payOS.checksumKey;
        console.log("validating webhookdata with checksum key is: ", checksumKey);
        const result = isValidData(webhookData.data, webhookData.signature, checksumKey);
        console.log("validating result: ", result);

        // Kiểm tra nếu thanh toán thành công
        if (result && result == true) {
            if (webhookData.desc === "success") {
                if (amount >= 10000) {
                    const sql = "CALL sp_update_org_verify_stat(?)";
                    const values = [orderCode];
                    const connection = await db.getConnection();
                    try {
                        await connection.beginTransaction();
                        const [results] = await connection.execute(sql, values);
                        console.log("Update verify status after transfering success result: ", results);
                        if (results.affectedRows > 0) {
                            await connection.commit();
                        } else {
                            await connection.rollback();
                        }
                    } catch (error) {
                        await connection.rollback();
                    } finally {
                        connection.release();
                    }
                    console.log(`Đã kích hoạt cho đơn hàng ${orderCode}`);
                }
            }
        }

        // Luôn trả về success true để PayOS không gửi lại
        return res.json({ success: true });

    } catch (error) {
        console.error("Webhook Error:", error);
        return res.json({ success: false });
    }
};

export const cancelPaymentLink = async (req, res) => {
    const { orderCode } = req.body;

    if (!orderCode) {
        return res.status(400).json({ error: "Thiếu mã đơn hàng" });
    }

    try {
        // Gọi PayOS để hủy
        const cancellationReason = "Khach hang huy giao dich";
        const result = await payOS.paymentRequests.cancel(orderCode, cancellationReason);

        // (Tùy chọn) Cập nhật DB: Gán status = 'CANCELLED'
        // await db.query("UPDATE users SET last_order_code = NULL WHERE last_order_code = ?", [orderCode]);

        return res.json({ success: true, data: result });
    } catch (error) {
        console.error("Lỗi hủy đơn:", error);
        return res.status(500).json({ error: "Không thể hủy đơn hàng" });
    }
};

const sortObjDataByKey = (object) => {
    const orderedObject = Object.keys(object)
        .sort()
        .reduce((obj, key) => {
            obj[key] = object[key];
            return obj;
        }, {});
    return orderedObject;
}

const convertObjToQueryStr = (object) => {
    return Object.keys(object)
        .filter((key) => object[key] !== undefined)
        .map((key) => {
            let value = object[key];
            // Sort nested object
            if (value && Array.isArray(value)) {
                value = JSON.stringify(value.map((val) => sortObjDataByKey(val)));
            }
            // Set empty string if null
            if ([null, undefined, 'undefined', 'null'].includes(value)) {
                value = '';
            }

            return `${key}=${value}`;
        })
        .join('&');
}

const isValidData = (data, currentSignature, checksumKey) => {
    const sortedDataByKey = sortObjDataByKey(data);
    const dataQueryStr = convertObjToQueryStr(sortedDataByKey);
    const dataToSignature = createHmac('sha256', checksumKey).update(dataQueryStr).digest('hex');
    return dataToSignature == currentSignature;
}