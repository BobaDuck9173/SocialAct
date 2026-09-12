import db from '../config/db.js'; // MySQL Connection
import { StreamChat } from "stream-chat";
import dotenv from "dotenv";
dotenv.config();
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import Post from '../models/Posts.js';
import { checkContentSafety } from '../service/moderationService.js';

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

const streamClient = StreamChat.getInstance(
    process.env.STREAM_API_KEY,
    process.env.STREAM_API_SECRET
);

export const createPosts = async (req, res) => {
    const MAIN_FOLDER = 'SocialAct';
    const currentId = req.user.userId;

    try {
        const { content, privacy, userInfo } = req.body;
        const files = req.files;
        const userObj = JSON.parse(userInfo);

        console.log("--- New Post Request ---");
        console.log("Content:", content);
        console.log("Privacy:", privacy);
        console.log("User:", userObj);
        console.log("userId:", currentId);
        console.log("files:", files);

        let uploadedMedia = [];

        // 1. Upload lên Cloudinary (Vẫn phải await để lấy URL/ID)
        if (files && files.length > 0) {
            const uploadPromises = files.map(async (file) => {
                const isVideo = file.mimetype.startsWith('video');
                const targetFolder = `${MAIN_FOLDER}/${isVideo ? 'Videos' : 'Images'}`;

                try {
                    const result = await cloudinary.uploader.upload(file.path, {
                        upload_preset: 'ml_default', // Preset này đã bật AI ngầm
                        resource_type: 'auto',
                        folder: targetFolder,
                        public_id: path.parse(file.originalname).name,
                        use_filename: true,
                    });

                    // Xóa file tạm
                    fs.unlinkSync(file.path);

                    // Lấy luôn kết quả, KHÔNG thèm check moderation ở đây nữa
                    return {
                        url: result.secure_url,
                        public_id: result.public_id,
                        type: result.resource_type
                    };

                } catch (uploadError) {
                    console.error(`Lỗi upload:`, uploadError);
                    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
                    return null;
                }
            });

            const results = await Promise.all(uploadPromises);
            uploadedMedia = results.filter(item => item !== null);
        }

        // 2. Lưu ngay vào DB (Status mặc định coi như là thành công)
        // Mẹo: Bạn có thể thêm field `status: 'reviewing'` nếu muốn hiện chữ "Đang duyệt" ở frontend
        const newPost = new Post({
            user: {
                userId: currentId,
                userName: userObj.userName,
                avatar: userObj.avatar
            },
            content,
            privacy,
            media: uploadedMedia,
            likes: [],
        });

        const savedPost = await newPost.save();
        console.log("saved Post: ", savedPost);
        // 3. Trả về ngay lập tức cho User sướng
        return res.status(200).json({
            message: "Đăng bài thành công! Hệ thống đang xử lý media.",
            data: {
                content: newPost.content,
                privacy: newPost.privacy,
                fileCount: files ? files.length : 0,
                newId: savedPost._id,
            }
        });

    } catch (error) {
        console.error("Error creating post:", error);
        return res.status(500).json({ message: "Lỗi server internal" });
    }
}

export const getPosts = async (req, res) => {
    const userId = req.user.userId;
    const id = req.query.idParam;
    let currentUserId = userId.toString();
    if (id != -1) {
        currentUserId = id.toString();
    }
    console.log("Getting post for user id: ", currentUserId);
    try {
        // Tìm bài viết theo userId
        // .sort({ createdAt: -1 }) nghĩa là sắp xếp giảm dần theo thời gian (mới nhất lên đầu)
        const data = await Post.find({ "user.userId": currentUserId }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Lấy danh sách bài viết thành công",
            count: data.length,
            post_list: data
        });

    } catch (error) {
        console.error("Error fetching user posts:", error);
        return res.status(500).json({ message: "Lỗi server internal", error: error.message });
    }
}

export const updatePostsComments = async (req, res) => {
    const { postId } = req.body;
    console.log("post id to sync:", postId);

    const channelId = `post_comment_${postId}`;
    try {
        const channel = streamClient.channel('posts', channelId);
        const { channel: channelData } = await channel.query();
        const realCommentCount = channelData.message_count || 0;

        console.log("Real comment count from Stream:", realCommentCount);

        await Post.findByIdAndUpdate(
            postId,
            {
                $set: { comments: realCommentCount.toString() }
                // Nếu bạn muốn lưu vào mảng comments (không khuyến khích vì nặng DB), logic sẽ phức tạp hơn.
                // Cách tốt nhất là lưu một số đếm (number).
            },
            { new: true } // Trả về document mới sau khi update
        );

        // Tìm bài viết theo postId
        const data = await Post.find({ _id: postId });

        console.log("post data", data);

        return res.status(200).json({
            message: "Đồng bộ và lấy bài viết thành công",
        });

    } catch (error) {
        console.error("Error syncing posts:", error);

        // Xử lý riêng trường hợp kênh chưa tồn tại trên Stream (VD: bài viết cũ chưa ai comment)
        if (error.code === 16) { // Error code 16 thường là channel not found
            return res.status(200).json({
                message: "Bài viết chưa có kênh chat, lấy dữ liệu gốc",
            });
        }

        return res.status(500).json({ message: "Lỗi server internal", error: error.message });
    }
}

export const toggleLikes = async (req, res) => {
    const currentId = req.user.userId;
    const { postId, uname, ava_url } = req.body;

    try {
        // BƯỚC 1: Kiểm tra xem User đã like bài viết
        // Tìm document khớp ID bài viết VÀ chứa userId trong mảng likes
        const postExists = await Post.findOne({
            _id: postId,
            "likes.userId": currentId.toString()
        });

        // BƯỚC 2: Chuẩn bị thao tác cập nhật
        // Đã like -> dùng $pull (kéo ra/xóa)
        // Chưa like -> dùng $addToSet (thêm vào, tránh trùng lặp)
        const updateOperation = postExists
            ? {
                // TRƯỜNG HỢP UNLIKE:
                // Xóa object có thuộc tính userId trùng khớp
                $pull: { likes: { userId: currentId.toString() } }
            }
            : {
                //TRƯỜNG HỢP LIKE:
                //Thêm trọn vẹn object bao gồm tên và avatar
                $addToSet: {
                    likes: {
                        userId: currentId.toString(),
                        userName: uname, // <--- Bắt buộc phải có
                        avatar: ava_url  // <--- Tùy chọn
                    }
                }
            };

        // BƯỚC 3: Cập nhật trực tiếp vào bài viết
        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            updateOperation,
            { new: true } // Trả về dữ liệu mới sau khi update để cập nhật UI
        );

        if (!updatedPost) {
            return res.status(404).json({ message: "Không tìm thấy bài viết" });
        }

        return res.status(200).json({
            message: postExists ? "Đã bỏ thích" : "Đã thích",
            likes: updatedPost.likes,
            total_likes: updatedPost.likes.length,
        });

    } catch (error) {
        console.error("Lỗi toggle like:", error);
        return res.status(500).json({ message: "Lỗi server", error: error.message });
    }
}

export const getHomePosts = async (req, res) => {
    //Lấy số page
    const page = parseInt(req.query.page) || 1;
    const limit = 5; // Số lượng bài mỗi lần lấy

    //Trang 1: skip 0
    //Trang 2: skip 10 (bỏ qua 10 bài đầu)
    const skip = (page - 1) * limit;

    //Truy vấn
    const data = await Post.find({ status: 'enable' }) // Lọc status enable
        .sort({ createdAt: -1 })    // Mới nhất lên đầu
        .skip(skip)                 // Bỏ qua các bài cũ
        .limit(limit);              // Chỉ lấy 5 bài

    console.log(`Đang lấy trang ${page}, số lượng: ${data.length} bài`);
    console.log(data);

    if (data) {
        return res.status(200).json({
            message: "Lấy danh sách bài viết thành công",
            count: data.length,
            post_list: data
        });
    }
}

export const checkIsOrg = async (req, res) => {
    const currentUserId = req.user.userId;

    const sql = "CALL sp_check_user_org(?)";
    const values = [currentUserId];

    try {
        const [rows] = await db.query(sql, values);
        console.log("check is org result: ", rows[0]);

        if(rows[0].length > 0){
            console.log("is org");
            return res.status(200).json({
                success: true,
                org_id: rows[0][0].org_id
            })
        }else{
            console.log("is not org");
            return res.status(200).json({
                success: true,
                org_id: -1
            })
        }
    } catch (error) {
        console.log("error found: ", error);
        return res.status(500).json({
            success: false,
            message: "something wrong happended"
        })
    }
}