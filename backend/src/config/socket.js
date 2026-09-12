import { Server } from "socket.io";

export const initSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: "http://localhost:5173", // URL của Frontend React
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        // console.log(`🔌 Socket connected: ${socket.id}`);

        // --- PHẦN 1: SUPPORT TICKET (Giữ nguyên logic cũ) ---
        socket.on('join_ticket', (ticketId) => {
            socket.join(`ticket_${ticketId}`);
        });

        socket.on('leave_ticket', (ticketId) => {
            socket.leave(`ticket_${ticketId}`);
        });

        // --- PHẦN 2: USER CHAT (MỚI - Chat cá nhân/nhóm) ---

        // 1. Tham gia phòng chat
        // conversationId lấy từ MySQL
        socket.on('join_chat', (conversationId) => {
            const roomName = `chat_${conversationId}`;
            socket.join(roomName);
            // console.log(`Socket ${socket.id} joined ${roomName}`);
        });

        // 2. Rời phòng chat
        socket.on('leave_chat', (conversationId) => {
            socket.leave(`chat_${conversationId}`);
        });

        // 3. Sự kiện: Đang nhập... (Typing)
        // Client gửi: { conversationId, userId, userName }
        socket.on('typing', (data) => {
            // Gửi cho tất cả người trong phòng TRỪ người gửi
            socket.to(`chat_${data.conversationId}`).emit('user_typing', data);
        });

        // 4. Sự kiện: Ngừng nhập
        socket.on('stop_typing', (data) => {
            socket.to(`chat_${data.conversationId}`).emit('user_stop_typing', data);
        });

        // 5. Sự kiện: Đã xem tin nhắn (Read Receipt)
        // Client gửi: { conversationId, messageId, userId }
        socket.on('mark_read', (data) => {
            // Báo cho những người khác trong phòng biết tin nhắn đã được xem
            socket.to(`chat_${data.conversationId}`).emit('message_read', data);
        });

        socket.on('disconnect', () => {
            console.log('🔌 User disconnected');
        });
    });

    return io;
};