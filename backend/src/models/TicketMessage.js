import mongoose from "mongoose";

const ticketMessageSchema = new mongoose.Schema({
    // Index giúp tìm tin nhắn của 1 ticket cực nhanh
    ticket_id: { type: Number, required: true, index: true },
    
    sender_id: { type: Number, required: true },
    sender_type: { 
        type: String, 
        enum: ['user', 'admin', 'system'], 
        required: true 
    },
    sender_name: { type: String, required: true },
    sender_avatar: { type: String },
    
    message_text: { type: String, required: true },
    
    attachments: [{
        file_name: String,
        file_url: String,
        file_type: String
    }],
    
    is_read: { type: Boolean, default: false },
    
    created_at: { type: Date, default: Date.now }
}, { 
    collection: 'ticket_messages' 
});

// Export Model để sử dụng ở nơi khác
const TicketMessage = mongoose.model('TicketMessage', ticketMessageSchema);

export default TicketMessage;