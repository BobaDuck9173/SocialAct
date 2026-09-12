import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  // Liên kết với ID phòng chat bên MySQL
  conversation_id: { 
    type: Number, 
    required: true, 
    index: true 
  },
  
  // Người gửi (User ID từ MySQL)
  sender_id: { 
    type: Number, 
    required: true 
  },
  
  content: { type: String, required: true },
  
  type: { 
    type: String, 
    enum: ['text', 'image', 'file', 'sticker', 'system'], 
    default: 'text' 
  },
  
  // File đính kèm (Lưu mảng để sau này có thể gửi nhiều ảnh 1 lúc)
  attachments: [{
    url: String,
    type: String,
    name: String,
    size: Number
  }],
  
  // Mảng ID người đã xem
  seen_by: [Number],
  
  // Thời gian (Index giảm dần để lấy tin mới nhất nhanh)
  created_at: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  collection: 'chat_messages' 
});

// Index kép quan trọng cho Pagination
chatMessageSchema.index({ conversation_id: 1, created_at: -1 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

export default ChatMessage;