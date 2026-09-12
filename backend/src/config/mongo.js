import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// Cấu hình chuỗi kết nối (Ưu tiên biến môi trường)
const MONGO_URI = process.env.MONGO_URI;

export const connectDB = async () => {
  try {
    // Kết nối (Mongoose v6+ không cần các options cũ)
    await mongoose.connect(MONGO_URI);
    
    console.log('✅ [Database] Đã kết nối MongoDB thành công!');
  } catch (error) {
    console.error('❌ [Database] Lỗi kết nối:', error.message);
    // Dừng chương trình nếu không kết nối được DB (vì API sẽ không chạy được)
    process.exit(1);
  }
};