import express from "express";
import http from "http";
import homeRoutes from "./routes/homeRoutes.js";
import authentication from "./routes/authentication.js";
import profileRoutes from "./routes/profileRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import cors from "cors";
import { connectDB } from "./config/mongo.js";
import { initSocket } from "./config/socket.js";
import dotenv from "dotenv";
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary from './routes/cloudinary.js';
dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = 5001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- MIDDLEWARES & ROUTES ---
app.use(express.json());
app.use((req, res, next) => {
    req.io = io;
    next();
});
app.use(cors({
    origin: "http://localhost:5173",
}));

app.use("/", homeRoutes);
app.use("/authentication", authentication);
app.use("/profile", profileRoutes);
app.use("/support", supportRoutes);
app.use("/event", eventRoutes);
app.use("/chat", chatRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use("/cloudinary", cloudinary);


// --- DATABASE & SOCKET ---
// 1. Kết nối DB
connectDB(); 

// 2. Khởi tạo Socket.io
const io = initSocket(server);

server.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
    console.log(`📡 Socket.IO đã sẵn sàng`);
    console.log(`=================================`);
});
