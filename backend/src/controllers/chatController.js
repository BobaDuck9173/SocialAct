import db from '../config/db.js'; // MySQL Connection
import { StreamChat } from "stream-chat";
import dotenv from "dotenv";
dotenv.config();
import { checkContentSafety } from '../service/moderationService.js';
import Post from '../models/Posts.js'

const streamClient = StreamChat.getInstance(
    process.env.STREAM_API_KEY,
    process.env.STREAM_API_SECRET
);

export const createPrivateChat = async (req, res) => {
    const currentId = req.user.userId;
    const myId = currentId.toString();
    const { partnerId } = req.body;

    //Tạo Channel ID nhất quán (Luôn sort để A_B giống B_A)
    //Ví dụ: myId=10, partnerId=5 => members=[5, 10] => ID="chat_5_10"
    const members = [myId, partnerId].sort();
    const channelId = `private_${members.join('_')}`;

    console.log("channel id: ", channelId);
    const channel = streamClient.channel('messaging', channelId, {
        image: 'https://link-avatar-mac-dinh.png',
        name: '', // Private chat thường không cần tên, UI sẽ hiện tên người kia
        members: members,
        created_by_id: myId,
    });

    await channel.create();

    //Trả về channelId cho FE navigate tới
    res.status(201).json({ channelId });
}

export const createGroupChat = async (req, res) => {
    const currentId = req.user.userId;
    const creatorId = currentId.toString();
    const { name, memberIds } = req.body;

    //ID ngẫu nhiên hoặc theo tên lớp
    const channelId = `group_${Date.now()}`;

    const channel = streamServerClient.channel('messaging', channelId, {
        name: name, // Ví dụ: "Nhóm Đồ Án 1"
        image: 'https://link-anh-nhom.png',
        members: [...memberIds, creatorId],
        created_by_id: creatorId,
    });

    await channel.create();

    //Trả về channelId cho FE navigate tới
    res.status(201).json({ channelId });
}

export const addUserToChanel = async (req, res) => {
    const userId = req.user.userId;
    const userIdToAdd = userId.toString();
    const { channelType, channelId } = req.body;

    console.log("adding user to room chat: ");
    console.log("user id: ", userId);
    console.log("channel type: ", channelType);
    console.log("channel id: ", channelId);

    const channel = streamClient.channel(channelType, channelId);
    try {
        await channel.addMembers([userIdToAdd]);
        console.log(`✅ Server đã thêm user ${userIdToAdd} vào phòng!`);
        res.status(200).json({
            success: true,
            message: "Đã thêm user"
        })
    } catch (error) {
        console.error("Lỗi:", error);
        res.status(500).json({
            success: false,
            message: "Thêm user thất bại"
        })
    }
}

export const contentModeration = async (req, res) => {
    const { text, type, post_id } = req.body;
    console.log("content moderation text ", text);
    console.log("content moderation type ", type);
    console.log("post_id is: ", post_id);
    const safetyResult = await checkContentSafety(text, type);
    console.log("safety result: ", safetyResult);
    if (safetyResult.score >= 0.7) {
        if (type === 'POST') await Post.deleteOne({ _id: post_id });
        return res.status(200).json({
            action: 'BLOCK',
            message: `Nội dung bị chặn do vi phạm tiêu chuẩn cộng đồng (${safetyResult.reason}).`
        });
    }

    // 2. NGƯỠNG VÙNG XÁM (0.4 -> 0.69)
    // Đây là điểm khác biệt giữa các loại
    if (safetyResult.score >= 0.4) {
        // A. BÀI VIẾT (POST) -> Cần trang trọng -> CHẶN
        if (type === 'POST') {
            await Post.deleteOne({ _id: post_id });
            return res.status(200).json({
                action: 'BLOCK',
                message: "Bài viết chứa từ ngữ không phù hợp với văn phong trang trọng.",
                masked: safetyResult.masked_content
            });
        }

        // B. BÌNH LUẬN & TIN NHẮN (COMMENT & CHAT) -> CHO QUA NHƯNG CHE (MASK)
        // Gom chung logic lại vì giờ yêu cầu giống nhau
        if (type === 'COMMENT' || type === 'CHAT') {
            return res.status(200).json({
                action: 'MASK',
                message: "Nội dung được gửi nhưng đã ẩn từ nhạy cảm.",
                masked: safetyResult.masked_content
            });
        }
    }

    if (type === 'POST') {
        await Post.findByIdAndUpdate(
            post_id,
            { $set: { status: "enable" } },
            { new: true }
        );
    }

    // 3. AN TOÀN (< 0.4) -> Cho qua tất cả
    return { action: 'ALLOW', message: "OK" };
}