import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  user: {
    userId: { type: String, required: true },
    userName: { type: String, required: true }, // Lưu thêm tên
    avatar: { type: String, required: false },
    _id: false
  },
  content: {
    type: String,
    default: ""
  },
  eventId: {
    type: String, // Lưu ID người đăng (nếu dùng MongoDB ID chuẩn thì đổi thành mongoose.Schema.Types.ObjectId)
    default: ""
  },
  // Mảng chứa các file media (Ảnh/Video) từ Cloudinary
  media: [
    {
      url: { type: String, required: true }, // Đường dẫn ảnh/video
      type: { type: String, enum: ['image', 'video'], default: 'image' }, // Loại
      public_id: { type: String } // ID trên Cloudinary (để sau này xóa/sửa)
    }
  ],
  // Các trường mặc định khác cho mạng xã hội
  likes: [
    {
      userId: { type: String, required: true },
      userName: { type: String, required: true }, // Lưu thêm tên
      avatar: { type: String, required: false }
    }
  ],
  comments: {
    type: String, // Mảng chứa comment (hoặc bạn có thể dùng collection riêng)
    default: "0"
  },
  privacy: {
    type: String,
    enum: ['public', 'followers', 'defined', 'me'],
    default: 'public'
  },
  status: {
    type: String,
    enum: ['enable', 'disable'],
    default: 'disable'
  }
}, {
  timestamps: true // Tự động tạo createdAt và updatedAt 
});

const Post = mongoose.model('Post', postSchema);

export default Post;