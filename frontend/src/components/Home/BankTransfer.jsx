import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react'; // Import thư viện QR
import { Copy, Shield, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';

const BankTransfer = ({ formData, setStep, setCode, orgId }) => {
    const [localLoading, setLocalLoading] = useState(false);
    const [paymentData, setPaymentData] = useState(null);
    const hasCalledAPI = useRef(false);

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success("Đã sao chép!");
    };

    const handleCreatePayment = async () => {
        setLocalLoading(true);
        try {
            const response = await axios.post("http://localhost:5001/authentication/verify/payment/create",
                { orgId },
                { headers: { Authorization: `Bearer ${localStorage.getItem('jwt')}` } }
            );

            if (response.status === 200) {
                setPaymentData(response.data.data);
                setCode(response.data.data.orderCode);
            }
        } catch (error) {
            console.error("Lỗi:", error);
            toast.error("Không thể tạo mã xác thực. Vui lòng thử lại.");
        } finally {
            setLocalLoading(false);
        }
    };

    const handleCancelPayment = async (isSkip = false) => {
        // Nếu chưa có mã thanh toán thì không cần gọi API hủy
        if (!paymentData) {
            return;
        }

        console.log("Canceling order: ", paymentData.orderCode);
        try {
            await axios.post(
                "http://localhost:5001/authentication/verify/payment/cancel",
                { orderCode: paymentData.orderCode },
                { headers: { Authorization: `Bearer ${localStorage.getItem('jwt')}` } }
            );

            setPaymentData(null); // Xóa QR đi để quay về trạng thái ban đầu
        } catch (error) {
            console.error("Lỗi hủy:", error);
            // Dù lỗi cũng cho qua nếu người dùng cố tình muốn bỏ qua
        } finally {
            if (isSkip) {
                setStep(4); // Chuyển sang bước tiếp theo sau khi đã nỗ lực hủy
            }
        }
    };

    useEffect(() => {
        if (!paymentData && formData.orgType === 'business' && !hasCalledAPI.current) {
            hasCalledAPI.current = true;
            handleCreatePayment();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        let intervalId;
        if (paymentData?.orderCode) {
            intervalId = setInterval(async () => {
                try {
                    // LƯU Ý: axios.get không có tham số 'body' ở giữa như post.
                    // Muốn gửi data, phải dùng params hoặc ghép vào url
                    const res = await axios.get("http://localhost:5001/authentication/verify/payment/user", {
                        params: { orgId }, // Gửi orderCode dưới dạng query param
                        headers: { Authorization: `Bearer ${localStorage.getItem('jwt')}` }
                    });

                    if (res.status === 200) {
                        const result = res.data.verify_status;

                        // Nếu đã thành công
                        if (result === "Trusted" || result === "trusted") {
                            console.log("Active thành công!");

                            // 1. Dừng vòng lặp ngay lập tức
                            clearInterval(intervalId);

                            // 2. Chuyển trạng thái
                            setStep(4);
                        }
                    }
                    // eslint-disable-next-line no-unused-vars
                } catch (error) {
                    // Lỗi im lặng để tránh spam console đỏ lòm, hoặc chỉ log lỗi quan trọng
                }
            }, 5000);
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paymentData]);

    return (
        <div className="animate-in fade-in slide-in-from-right-4 duration-500 w-full">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-800">Xác thực Tài khoản</h3>
                <span className="text-sm text-slate-400 font-medium">Bước 3/4</span>
            </div>

            {/* GIAO DIỆN "PENNY TEST" CHO DOANH NGHIỆP */}
            {formData.orgType === 'business' ? (
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <div className="flex gap-4 items-start mb-6">
                        <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
                            <Shield className="w-8 h-8" />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-slate-800">Yêu cầu chuyển khoản xác thực</h4>
                            <p className="text-sm text-slate-600 mt-1">
                                Vui lòng chuyển khoản <strong>10.000đ</strong> để hệ thống tự động kích hoạt.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white px-6 py-8 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-center">

                        {/* CỘT TRÁI: MÃ QR */}
                        <div className="shrink-0">
                            {localLoading ? (
                                <div className="w-48 h-48 bg-slate-100 rounded-lg flex items-center justify-center">
                                    <span className="loading loading-spinner text-emerald-600"></span>
                                </div>
                            ) : paymentData ? (
                                <>
                                    {/* Dùng chuỗi QR từ PayOS để tạo ảnh QR */}
                                    <img
                                        src={`https://img.vietqr.io/image/${paymentData.bin}-${paymentData.accountNumber}-compact.png?amount=${paymentData.amount}&addInfo=${encodeURIComponent(paymentData.description)}&accountName=${encodeURIComponent(paymentData.accountName)}`}
                                        alt="VietQR Code"
                                        className="w-64 h-64 border-0"
                                    />
                                </>
                            ) : (
                                <button onClick={handleCreatePayment} className="btn btn-sm btn-outline">Tải lại mã</button>
                            )}
                        </div>

                        {/* CỘT PHẢI: THÔNG TIN CHI TIẾT */}
                        {paymentData && (
                            <div className="flex-1 space-y-4 w-full z-9999 pr-10 border-0">
                                <div>
                                    <div className="text-xs text-black uppercase font-bold mb-0.5">Ngân hàng</div>
                                    <span className="font-bold text-black">MB Bank - NH TMCP Quân Đội</span>
                                </div>

                                <div>
                                    <div className="text-xs text-black uppercase font-bold mb-0.5">Chủ sở hữu</div>
                                    <span className="font-bold text-black">Nguyễn Chí Cường</span>
                                </div>

                                <div>
                                    <div className="text-xs font-bold text-black uppercase mb-0.5">Số tài khoản</div>
                                    <div className="flex items-center gap-3 justify-between">
                                        <span className="font-bold text-black">
                                            0842326539
                                        </span>
                                        <button onClick={() => copyToClipboard("0842326539")} className="btn btn-xs btn-ghost btn-square hover:bg-transparent">
                                            <Copy className="w-4 h-4 text-slate-300" />
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <div className="text-xs text-black uppercase font-bold mb-0.5">Số tiền</div>
                                    <div className="flex items-center gap-3 justify-between">
                                        <span className="font-bold text-black">
                                            {paymentData.amount.toLocaleString()} VND
                                        </span>
                                        <button onClick={() => copyToClipboard(paymentData.amount)} className="btn btn-xs btn-ghost btn-square hover:bg-transparent">
                                            <Copy className="w-4 h-4 text-slate-300" />
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <div className="text-xs text-black uppercase font-bold mb-0.5">Nội dung (Bắt buộc)</div>
                                    <div className="flex items-center gap-3 justify-between">
                                        <span className="font-bold text-black">
                                            {paymentData.description}
                                        </span>
                                        <button onClick={() => copyToClipboard(paymentData.description)} className="btn btn-xs btn-ghost btn-square hover:bg-transparent">
                                            <Copy className="w-4 h-4 text-slate-300" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 text-center text-xs text-slate-400 italic">
                        *Lưu ý: Vui lòng nhập chính xác Nội dung chuyển khoản để hệ thống tự động xác thực.
                    </div>
                </div>
            ) : (
                /* GIAO DIỆN CŨ CHO NHÓM TỰ PHÁT */
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-center">
                    {/* ... Code cũ giữ nguyên ... */}
                </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="flex justify-between mt-8">
                <button
                    onClick={() => { setStep(2); handleCancelPayment(false); }}
                    className="btn btn-ghost text-slate-500">Quay lại</button>
                <div className="flex gap-2">
                    <button
                        className="btn btn-ghost text-slate-400"
                        onClick={() => { setStep(4); handleCancelPayment(true); }}>Bỏ qua</button>
                    {/* Nút bấm này sẽ gọi hàm check trạng thái hoặc chuyển bước */}
                </div>
            </div>
        </div>
    )
}

export default BankTransfer
