import db from "../config/db.js";
import dotenv from "dotenv";
dotenv.config();
import TicketMessage from '../models/TicketMessage.js';
import { StreamChat } from "stream-chat";
dotenv.config();

const streamClient = StreamChat.getInstance(
    process.env.STREAM_API_KEY,
    process.env.STREAM_API_SECRET
);

export async function newTicket(req, res) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const userId = req.user.userId;
        const { title, category, priority, description, attachments } = req.body;
        let url;
        console.log("Received new ticket data:", req.body);
        if (attachments.length > 0) {
            url = attachments[0].file_url;
        } else {
            url = null;
        }
        const ticketCode = `TIC-${Date.now()}`;
        const values = [ticketCode, userId, title, description, category, priority, url];

        console.log("Creating ticket with values:", values);
        //Lưu vào MySQL
        const querry = 'CALL sp_create_help_ticket(?, ?, ?, ?, ?, ?, ?)';

        const [result] = await connection.execute(querry, values);

        console.log("Ticket creation result:", result);
        const newTicketId = result[0][0].insertId;

        console.log("New ticket created with ID:", newTicketId);
        console.log("MySQL affectedRows:", result[0].length);

        //MYSQL LƯU THÀNH CÔNG --> TẠO CHAT VÀ TRẢ VỀ KẾT QUẢ
        if (result[0].length > 0) {
            const chatId = await createTicketMessage(userId.toString(), title, newTicketId.toString(), description);

            const sql = 'CALL sp_create_chat_room(?, ?)';
            const datas = [chatId, newTicketId];

            console.log("creating room with data: ", datas);

            const [rows] = await connection.execute(sql, datas);

            console.log("create room result: ", rows.affectedRows);

            if (rows.affectedRows > 0) {
                //COMMIT
                await connection.commit();

                //Trả về kết quả
                res.status(201).json({
                    message: 'Tạo yêu cầu thành công',
                    ticket: {
                        id: newTicketId,
                        code: ticketCode,
                        title,
                        status: 'open'
                    }
                });
            } else {
                await connection.rollback();
                res.status(400).json({
                    success: false,
                    message: "Failed to create ticket!",
                });
            }
        } else {
            await connection.rollback();
            res.status(400).json({
                success: false,
                message: "Failed to create ticket!",
            });
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.error('❌ Lỗi tạo ticket:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ' });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function updateStatus(req, res) {
    const userId = req.user.userId;
    const { ticketId, stat } = req.body;
    let querry = "CALL sp_update_help_status(?, ?)";
    let values = [ticketId, stat];

    if (stat === 'processing'){
        querry = "CALL sp_assign_support(?, ?, ?)";
        values = [ticketId, stat, userId]
    }
    
    //START A NEW TRANSACTION
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //CREATE TICKET
        const [result] = await connection.execute(querry, values);

        //COMMIT
        await connection.commit();
        console.log("update ticket");
        console.log(result);
        if (result.affectedRows > 0) {
            if (stat === 'processing') {
                res.status(200).json({
                    success: true,
                    stat: 'accepted',
                    message: "Ticket status updated!",
                });
            } else if (stat === 'rejected') {
                res.status(200).json({
                    success: true,
                    stat: 'rejected',
                    message: "Ticket status updated!",
                });
            } else if(stat === 'closed'){
                res.status(200).json({
                    success: true,
                    stat: 'rejected',
                    message: "Ticket status updated!",
                });
            }


        } else {
            await connection.rollback();
            res.status(400).json({
                success: false,
                message: "Failed to update ticket status!",
            });
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Something wrong happened!." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function getList(req, res) {
    try {
        // filter: 'active' | 'history' | undefined (lấy hết)
        const { filter } = req.query;
        const userId = req.user.userId;

        console.log(filter, userId);

        // Bắt đầu câu lệnh SQL cơ bản
        let querry;

        // --- DATABASE FILTERING (Tối ưu tốc độ) ---
        // Thay vì lấy hết về rồi dùng JS filter, ta thêm điều kiện WHERE vào SQL
        // MySQL sẽ dùng Index để tìm cực nhanh
        if (filter === 'uActive') {
            querry = `CALL sp_get_user_active_ticket_list(?)`;
        }
        else if (filter === 'uHistory') {
            querry = `CALL sp_get_user_history_ticket_list(?)`;
        }
        else if (filter === 'adPending') {
            querry = `CALL sp_get_ticket_profile_list`;
        }
        else if (filter === 'adActive') {
            querry = `CALL sp_get_active_ticket(?)`;
        } else if (filter === 'adHistory') {
            querry = `CALL sp_get_history_ticket`;
        }

        console.log("sql: ", querry);
        // Thực thi câu lệnh đã tối ưu
        const [tickets] = await db.query(querry, [userId]);

        console.log("tickets: ", tickets);

        const formattedTickets = tickets[0].map(t => ({
            id: t.ticket_code,
            realId: t.id,
            title: t.title,
            category: t.category,
            priority: t.priority,
            status: t.status,
            date: new Date(t.created_at).toLocaleDateString('vi-VN'),
            lastUpdate: new Date(t.updated_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
            description: t.description,
            messages: 0,
            room: t.room,
            user: t.name,
            ava_url: t.ava_url
        }));

        console.log(formattedTickets);

        res.status(200).json(formattedTickets);

    } catch (error) {
        console.error('❌ Lỗi lấy danh sách ticket:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ' });
    }
}

export async function getHistory(req, res) {
    const currentUserId = req.user.userId;
    const querry = "CALL sp_ticket_history(?)";
    const values = [currentUserId];

    try {
        const [rows] = await db.query(querry, values);

        if (rows[0].length > 0) {
            res.status(200).json({
                success: true,
                message: "Ticket list",
                data: rows[0]
            });
        } else {
            res.status(200).json({
                success: true,
                message: "No tickets found",
                data: []
            });
        }
    } catch (error) {
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Something wrong happened!." });
    }
}

export async function getTicketMessages(req, res) {
    try {
        const id = req.query.ticketId;
        console.log("Đang lấy tin nhắn của ticket: ", id);
        // Query MongoDB
        const messages = await TicketMessage.find({ ticket_id: id })
            .sort({ created_at: 1 });
        res.status(200).json(messages);
        console.log("Lấy tin nhắn thành công", messages);
    } catch (error) {
        console.error('❌ Lỗi lấy tin nhắn:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ' });
    }
}

async function createTicketMessage(userId, title, ticketId) {
    const channelId = `support_ticket_${ticketId}`;

    try {
        // --- QUAN TRỌNG: Chỉ add userId vào members ---
        const channel = streamClient.channel('support', channelId, {
            name: `Hỗ trợ: ${title}`,
            image: 'https://icon-support.png',
            members: [userId], // <--- CHỈ CÓ USER, CHƯA CÓ ADMIN
            created_by_id: userId,
            ticket_id: ticketId
        });

        await channel.create();

        return channelId;
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi tạo ticket' });
    }
}