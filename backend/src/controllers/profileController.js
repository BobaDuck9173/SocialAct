import db from "../config/db.js";
import express from "express";
import { StreamChat } from "stream-chat";
import dotenv from "dotenv";
dotenv.config();
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import Posts from '../models/Posts.js'

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

const streamClient = StreamChat.getInstance(
    process.env.STREAM_API_KEY,
    process.env.STREAM_API_SECRET
);

export async function getProfile(req, res) {
    try {
        const userId = req.user.userId;
        const id = req.query.idParam;
        let currentUserId = userId.toString();
        if (id != -1) {
            currentUserId = id.toString();
        }
        const querry = "CALL sp_get_profile(?)";
        const values = [currentUserId];

        console.log("Fetching profile for user id: " + currentUserId);

        const [rows] = await db.query(querry, values);

        if (rows[0].length > 0) {

            // --- BẮT ĐẦU CODE STREAM CHAT ---

            //Tạo Token (Vé vào cổng) - Quan trọng nhất
            const streamToken = streamClient.createToken(currentUserId);

            console.log("token:", streamToken);

            // 2. (Tùy chọn) Đồng bộ thông tin User lên Stream luôn cho tiện
            // Để sau này hiển thị tên/avatar bên chat đỡ phải query lại MySQL
            await streamClient.upsertUser({
                id: currentUserId,
                name: rows[0][0].name,
                image: rows[0][0].ava_url,
                role: 'user',
            });

            // --- KẾT THÚC CODE STREAM CHAT ---

            res.status(200).json({
                success: true,
                userId: currentUserId,
                uname: rows[0][0].name,
                dob: rows[0][0].dob,
                gender: rows[0][0].gender,
                phone: rows[0][0].phone,
                avatar: rows[0][0].ava_url,
                banner: rows[0][0].bann_url,
                email: rows[0][0].email,
                //Token để chat
                chatToken: streamToken,
                //API Key public để FE dùng
                streamApiKey: process.env.STREAM_API_KEY,
                role: rows[0][0].role_id
            });

            console.log(rows[0][0].role_id);
        } else {
            res.status(404).json({
                success: false,
                message: "profile not found"
            })
        }

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Server Error" });
    }
}

export async function getOrgProfile(req, res) {
    try {
        const orgId = req.user.orgId;
        const id = req.query.idParam;
        let currentOrgId = orgId.toString();
        if (id != -1) {
            currentOrgId = id.toString();
        }
        const querry = "CALL sp_get_org_profile(?)";
        const values = [currentOrgId];

        console.log("Fetching profile for org id: " + currentOrgId);

        const [rows] = await db.query(querry, values);

        if (rows[0].length > 0) {

            // --- BẮT ĐẦU CODE STREAM CHAT ---

            //Tạo Token (Vé vào cổng) - Quan trọng nhất
            const streamToken = streamClient.createToken(currentOrgId);

            console.log("token:", streamToken);

            // 2. (Tùy chọn) Đồng bộ thông tin User lên Stream luôn cho tiện
            // Để sau này hiển thị tên/avatar bên chat đỡ phải query lại MySQL
            await streamClient.upsertUser({
                id: currentOrgId,
                name: rows[0][0].org_name,
                image: rows[0][0].ava_url,
                role: 'user',
            });


            // --- KẾT THÚC CODE STREAM CHAT ---

            res.status(200).json({
                success: true,
                userId: currentOrgId,
                uname: rows[0][0].org_name,
                dob: null,
                gender: null,
                phone: null,
                avatar: rows[0][0].ava_url,
                banner: rows[0][0].bann_url,
                email: null,
                //Token để chat
                chatToken: streamToken,
                //API Key public để FE dùng
                streamApiKey: process.env.STREAM_API_KEY,
                role: 5
            });
        } else {
            res.status(404).json({
                success: false,
                message: "profile not found"
            })
        }

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Server Error" });
    }
}

export async function updateProfile(req, res) {
    try {
        console.log("backend called");
        const { userId, uname, fortmatDob, fortmatGender, phone } = req.body;
        const files = req.files;
        let id;
        if (userId == -1) {
            id = req.user.userId;
        } else {
            id = userId;
        }

        const MAIN_FOLDER = 'SocialAct';
        let uploadedMedia = [];

        // 1. Upload lên Cloudinary (Vẫn phải await để lấy URL/ID)
        if (files && files.length > 0) {
            console.log("start uploading avatar");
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
        console.log(uploadedMedia.length);
        if (uploadedMedia.length > 0) {
            const querry = "CALL sp_update_profile(?, ?, ?, ?, ?, ?)";
            const ava_url = fortmatURL(uploadedMedia[0].url);
            const values = [id, uname, fortmatDob, fortmatGender, phone, ava_url];
            console.log("update profile with values: ", values);
            const [result] = await db.query(querry, values);

            if (result.affectedRows > 0) {
                const userIdString = userId.toString();
                await Posts.updateMany(
                    { "user.userId": userIdString },
                    {
                        $set: {
                            "user.userName": uname,
                            "user.avatar": ava_url
                        }
                    }
                );
                res.status(200).json({
                    success: true,
                    message: "Profile updated"
                });
            } else {
                res.status(200).json({
                    success: true,
                    message: "Nothing happened"
                });
            }
        }

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Server Error" });
    }
}

export async function deleteProfile(req, res) {
    try {
        const userId = req.body.userId;
        let id;
        if (userId === -1) {
            id = req.user.userId;
        } else {
            id = userId;
        }
        console.log("Deleting profile for user id: " + id);
        const querry = "CALL sp_delete_profile(?)";
        const values = [id];

        const [result] = await db.query(querry, values);

        if (result.affectedRows > 0) {
            res.status(200).json({
                success: true,
                message: "Profile deleted"
            });
        }

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Server Error" });
    }
}

export async function newFollow(req, res) {
    const currentUserId = req.user.userId;
    const { targetId } = req.body;
    const querry = "CALL sp_add_follows(?, ?)";
    const values = [currentUserId, targetId];

    //START A NEW TRANSACTION
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //CREATE FOLLOWS
        const [result] = await connection.execute(querry, values);

        const id = result[0][0].insertId;

        //COMMIT
        await connection.commit();
        if (id) {
            res.status(201).json({
                success: true,
                isFollow: true,
                follow_id: id
            });
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Relationship already exist." });
        }
        res.status(500).json({ message: "Creation failed." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function removeFollow(req, res) {
    const follow_id = req.body.followId;
    const querry = "CALL sp_delete_follow(?)";
    const values = [follow_id];

    //START A NEW TRANSACTION
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //REMOVE FOLLOWS
        const [result] = await connection.execute(querry, values);

        //COMMIT
        await connection.commit();
        if (result.affectedRows > 0) {
            res.status(200).json({
                success: true,
                isFollow: false,
            });
        } else {
            res.status(500).json({
                success: false,
                message: "No follows removed!"
            })
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Removal failed." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function checkFollow(req, res) {
    const userId = req.user.userId;
    const id = req.query.targetId;
    const querry = "CALL sp_check_follow(?, ?)";
    const values = [id, userId];

    //START A NEW TRANSACTION
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //REMOVE FOLLOWS
        const [result] = await connection.execute(querry, values);

        //COMMIT
        await connection.commit();
        if (result[0].length > 0) {
            res.status(200).json({
                success: true,
                isFollowed: true,
                follow_id: result[0][0].id

            });
        } else if (result[0].length < 1) {
            res.status(200).json({
                success: true,
                isFollowed: false,
            });
        } else {
            res.status(500).json({
                success: false,
                message: "No follows removed!"
            })
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Removal failed." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function getFollowers(req, res) {
    const userId = req.user.userId;
    const querry = "CALL sp_count_followers(?)";
    const values = [userId];

    try {
        const [result] = await db.query(querry, values);

        if (result[0].length > 0) {
            res.status(200).json({
                success: true,
                count: result[0][0].totalFollowers,
            });
        } else {
            res.status(500).json({
                success: false,
                count: 0,
                message: "No counts made!"
            })
        }

    } catch (error) {
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Count failed." });
    }
}

export async function searchProfile(req, res) {
    const { p_info } = req.body;

    const querry = "CALL sp_search_profile(?)";
    const values = [p_info];

    //If null, undefined, or empty string
    if (!p_info || p_info.length < 1) {
        return res.status(200).json({
            success: true,
            data: [] //Always return an array, even if empty
        });
    }

    //Only run the query if actual text
    try {
        const [rows] = await db.query(querry, values);

        if (rows[0].length > 0) {
            res.status(200).json({
                success: true,
                data: rows[0] // Stored procedures return an array of arrays
            });
        } else {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        res.status(500).json({
            success: false,
            message: "Something wrong happened!."
        });
    }
}

export async function updateRole(req, res) {
    const { userId, role } = req.body;
    const querry = "CALL sp_set_role(?, ?)";
    const values = [userId, role];

    //START A NEW TRANSACTION
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //UPDATE ROLE
        const [result] = await connection.execute(querry, values);

        //COMMIT
        await connection.commit();

        if (result.affectedRows > 0) {
            res.status(200).json({
                success: true,
                message: "Role updated!",
            });
        } else {
            res.status(200).json({
                success: true,
                message: "Nothing happened!",
            });
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Failed to update." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function checkRole(req, res) {
    const userId = req.user.userId;
    const querry = "CALL sp_get_role(?)";
    const values = [userId];

    try {
        //GET ROLE
        const [rows] = await db.query(querry, values);

        if (rows[0].length > 0) {
            res.status(200).json({
                success: true,
                role: rows[0][0].role_id
            });
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Failed to get user role." });
    }
}

export async function switchToOrg(req, res) {
    const user_id = req.user.userId;
    const { org_id } = req.body;
    console.log("switching to org");
    const token = jwt.sign(
        {
            orgId: org_id,
            userId: user_id
        },
        process.env.JWT_SECRET,
        { expiresIn: '30d' } // Token expires in 30 days
    );

    res.status(200).json({
        success: true,
        jwt: token,
        org_id: org_id
    });
}

export async function switchToUser(req, res) {
    const user_id = req.user.userId;
    const org_id = req.body;
    console.log("switching to user id: ", user_id);
    const token = jwt.sign(
        {
            userId: user_id
        },
        process.env.JWT_SECRET,
        { expiresIn: '30d' } // Token expires in 30 days
    );

    res.status(200).json({
        success: true,
        jwt: token,
        org_id: org_id
    });
}

function fortmatURL(string) {
    const url = string;

    // Định nghĩa điểm cắt (bao gồm cả dấu / phía sau)
    const separator = "upload/";

    // 1. Tìm vị trí bắt đầu của "upload/"
    const index = url.indexOf(separator);

    if (index !== -1) {
        // Tính toán điểm cắt (vị trí bắt đầu + độ dài của chuỗi "upload/")
        const cutPoint = index + separator.length;

        // PHẦN 1: Từ đầu đến hết "upload/"
        const part1 = url.slice(0, cutPoint);

        // PHẦN 2: Từ sau "upload/" đến hết
        const part2 = url.slice(cutPoint);

        console.log("Phần 1:", part1);
        console.log("Phần 2:", part2);

        const part3 = "w_500,h_500,c_fill,g_face,q_100,e_sharpen:100";
        console.log(`ava_url: ${part1}${part3}/${part2}`);
        return `${part1}${part3}/${part2}`
    }
}