import express from 'express';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// --- CẤU HÌNH MULTER ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Lưu ý: Đảm bảo thư mục 'uploads/' đã tồn tại ở root
    cb(null, 'uploads/'); 
  },
  filename: function (req, file, cb) {
    // Đặt tên file: timestamp-random.duoifile
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

export const upload = multer({ storage: storage });
