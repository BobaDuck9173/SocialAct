import express from "express";
import { v2 as cloudinary } from 'cloudinary';
import Post from '../models/Posts.js';

// Cấu hình Cloudinary (nếu chưa có)
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

export async function fileUploadResult(req, res) {
    console.log("Cloudniray hooked");
    try {
        const { notification_type, moderation_status, moderation_kind, public_id } = req.body;

        // 1. (QUAN TRỌNG) Xác thực bảo mật
        // Để đảm bảo request này thực sự đến từ Cloudinary chứ không phải hacker
        const signature = req.headers['x-cld-signature'];
        const timestamp = req.headers['x-cld-timestamp'];
        const bodyString = JSON.stringify(req.body); // Hoặc raw body tuỳ framework

        const isValid = cloudinary.utils.verifyNotificationSignature(
            bodyString,
            timestamp,
            signature
        );

        if (!isValid) {
            console.log("⚠️ Fake request phát hiện!");
            return res.status(401).send('Invalid signature');
        }

        // 2. Chỉ xử lý thông báo về Moderation
        if (notification_type === 'moderation') {

            // NẾU ẢNH BỊ TỪ CHỐI (REJECTED)
            if (moderation_status === 'rejected') {
                console.log(`❌ CẢNH BÁO: Ảnh ${public_id} vi phạm.`);

                // 1. Tìm bài viết chứa ảnh
                const post = await Post.findOne({ "media.public_id": public_id });

                if (post) {
                    console.log(`--> Phát hiện bài viết ID: ${post._id}. Tiến hành xóa sổ toàn bộ.`);

                    // 2. (Quan trọng) Lấy danh sách TẤT CẢ ảnh trong bài viết này để xóa trên Cloud
                    // (Tránh việc xóa bài xong để lại rác trên cloud)
                    const allImageIds = post.media.map(m => m.public_id);

                    if (allImageIds.length > 0) {
                        // Xóa hàng loạt trên Cloudinary
                        await cloudinary.api.delete_resources(allImageIds);
                        console.log(`--> Đã xóa ${allImageIds.length} file media trên Cloudinary.`);
                    }

                    // 3. Xóa bài viết vĩnh viễn khỏi MongoDB
                    await Post.deleteOne({ _id: post._id });
                    console.log(`--> Đã xóa bài viết khỏi Database.`);

                    // 4. (Tùy chọn) Gửi thông báo (Notification) cho User
                    // await Notification.create({ userId: post.user.userId, message: "Bài viết của bạn bị xóa do vi phạm tiêu chuẩn cộng đồng." });
                } else {
                    console.log("--> Không tìm thấy bài viết (Có thể đã bị xóa trước đó).");
                }
            }
        }

        return res.status(200).send('OK');
    } catch (error) {
        console.error("Webhook Error:", error);
        return res.status(500).send('Server Error');
    }
}