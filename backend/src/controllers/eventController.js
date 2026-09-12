import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import body from "express-validator"
dotenv.config();
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import EventPosts from '../models/EventPosts.js';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

//ADMIN DASHBOARD - HOME - USER DASHBOARD
export async function getList(req, res) {
    const currentUserId = req.user.userId;
    const userId = req.query.id;
    const status = req.query.stat;

    let querry = "CALL sp_get_user_event_list(?, ?)";
    let values = [currentUserId, status];
    if (userId === "-1") { //admin
        if (status == "Pending") {
            querry = "CALL sp_get_event_list(?)";
        } else {
            querry = "CALL sp_get_event_list_running";
        }
        values = [status];
    } else if (userId === "0") {
        querry = "CALL sp_get_home_event_list";
    }

    console.log("userId: ", userId);
    console.log("status: ", status);
    console.log("querry: ", querry);

    try {

        //Get event list
        const [rows] = await db.query(querry, values);

        if (rows[0].length > 0) {
            res.status(200).json({
                success: true,
                list: rows[0],
            });
        }

        console.log(rows[0]);

    } catch (error) {
        console.log("error found");
        console.log(error.message);
        res.status(500).json({ message: "Failed to get event list." });
    }
}

export async function newEvent(req, res) {
    const MAIN_FOLDER = 'SocialAct';
    const files = req.files;
    console.log("files:", files);
    const file = (files && files.length > 0) ? files[0] : null;
    let uploadedMedia = "";

    if (file) {
        console.log(`Đang xử lý file: ${file.originalname}...`);

        const targetFolder = `${MAIN_FOLDER}/Images`;

        try {
            // 2. Upload file lên Cloudinary
            const result = await cloudinary.uploader.upload(file.path, {
                resource_type: 'auto',
                folder: targetFolder,
                public_id: path.parse(file.originalname).name,
                use_filename: true
            });

            // 3. Upload thành công -> Xóa file tạm trên server
            fs.unlinkSync(file.path);

            // 4. Gán kết quả (Lưu ý: Đây là 1 Object, không phải Array)
            uploadedMedia = result.secure_url;

            console.log("Upload thành công - img_url:", uploadedMedia);
        } catch (uploadError) {
            console.error(`Lỗi upload file ${file.originalname}:`, uploadError);

            // Xóa file tạm nếu lỗi
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);

            uploadedMedia = null; // Đánh dấu là lỗi
        }
    }
    const currentUserId = req.user.userId;
    const orgId = req.user.orgId;
    const formData = JSON.parse(req.body.formData);
    console.log("Creating new event with data: ", formData);
    const querry = "CALL sp_create_event_ticket(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    const org_id = orgId ? orgId : null;
    const userId = currentUserId ? currentUserId : null;
    const host_name = formData.organizerName;
    const category = formData.category;
    const host_by = formData.organizerType === 2 ? 'individual' : 'organisation';
    const img_url = uploadedMedia;
    const capacity = String(formData.participantLimit);
    const title = formData.title;
    const schedule = JSON.stringify(formData.schedule.length > 0 ? formData.schedule : null);
    const requirements = formData.requirements.length > 0 ? formData.requirements.join('@#@#@') : null;
    const description = formData.description
    const location = formData.locationName;
    const dateStart = formatDate(formData.startDate);
    const dateEnd = formatDate(formData.endDate);
    const timeStart = formatTime(formData.startTime);
    const timeEnd = formatTime(formData.endTime);
    const lat = formData.lat;
    const lng = formData.lng;
    let cate = '';
    switch (category) {
        case "social_welfare":
            cate = "Từ thiện";
            break;
        case "volunteer":
            cate = "Tình nguyện";
            break;
        case "education":
            cate = "Giáo dục";
            break;
        case "culture":
            cate = "Văn hoá";
            break;
        case "environment":
            cate = "Môi trường";
            break;
        case "other":
            cate = "Hoạt động khác";
            break;
    }

    const sqlCheck = "CALL sp_check_exist_date(?, ?, ?, ?, ?, ?)";
    const datasCheck = [dateStart, timeStart, dateEnd, timeEnd, lat, lng];

    const [checkResult] = await db.query(sqlCheck, datasCheck);
    console.log("check result", checkResult);

    if (checkResult[0].length < 1) {
        let approval = 1;
        if (formData.approveRegister == true)
            approval = 0;
        const values = [userId, org_id, title, description, schedule, requirements, location,
            dateStart, dateEnd, timeStart, timeEnd, capacity, img_url, host_by, cate, approval, host_name, lat, lng];

        console.log("Values for new event: ", values);
        //START A NEW TRANSACTION
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            //CREATE TICKET
            const [result] = await connection.query(querry, values);

            const eventId = result[0][0].insertId;

            console.log("result structure: ", result);
            if (eventId) {
                //CREATE POST
                const isSuccess = await eventPost(eventId, host_name, img_url, title, description, dateStart, timeStart, location, formData.participantLimit);
                console.log(isSuccess);
                if (isSuccess != false) {
                    const newEventPostId = isSuccess;
                    //COMMIT
                    await connection.commit();
                    const sql = "CALL sp_check_org_trusted(?)";
                    const id = [orgId];
                    const [rows] = await connection.query(sql, id);
                    console.log(rows);
                    if (rows[0].length > 0) {
                        if (rows[0][0].verify_status == "Trusted") {
                            console.log("org trusted-> auto approved");
                            await EventPosts.findByIdAndUpdate(
                                { _id: newEventPostId },
                                { $set: { status: "enable" } },
                                { new: true }
                            );

                            const q = "CALL sp_update_event_status(?, ?)";
                            const values = [eventId, "Approved"]
                            const [r] = await db.query(q, values);
                        }
                    }
                    res.status(201).json({
                        success: true,
                        message: "New event created!",
                    });
                } else {
                    //ROLBACK
                    await connection.rollback();
                    res.status(500).json({
                        success: false,
                        message: "Creation failed.",
                    });
                }
            } else {
                //ROLBACK
                await connection.rollback();
                res.status(500).json({
                    success: false,
                    message: "Creation failed.",
                });
            }

        } catch (error) {
            await connection.rollback();
            console.log("error found");
            console.log(error.message);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ message: "Event already exist." });
            }
            res.status(500).json({ message: "Creation failed." });
        } finally {
            //Release Connection 
            connection.release();
        }
    } else {
        res.status(500).json({
            success: false,
            message: "1 event at a time",
        });
    }


}

export async function updateTicket(req, res) {
    const { ticketId, eventTitle, eventDescription, eventLocation, eventDate, eventTime, eventCapacity, eventStatus } = req.body;
    const querry = "CALL sp_update_event_ticket(?, ?, ?, ? , ? , ?, ?, ?)";
    const values = [ticketId, eventTitle, eventDescription, eventLocation, eventDate, eventTime, eventCapacity, eventStatus];

    //START A NEW TRANSACTION
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //UPDATE TICKET
        const [result] = await connection.execute(querry, values);

        //COMMIT
        await connection.commit();

        if (result.affectedRows > 0) {
            res.status(200).json({
                success: true,
                message: "Ticket updated!",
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

export async function updateTicketStatus(req, res) {
    const { ev_id, stat } = req.body;
    console.log("updating ticket id: ", ev_id);
    console.log("updating status: ", stat);

    const sql = 'CALL sp_update_event_status(?, ?)';
    const values = [ev_id, stat];

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.execute(sql, values);
        console.log("ticket status updating result: ", rows);
        if (rows.affectedRows > 0) {
            await connection.commit();
            res.status(200).json({
                success: true,
                message: "Ticket status updated"
            })
        } else {
            await connection.rollback();
            res.status(200).json({
                success: false,
                message: "Failed updating ticket status"
            })
        }

    } catch (error) {
        await connection.rollback();

        console.log("backend error: ", error);
        res.status(500).json({
            success: false,
            message: "something wrong happended"
        })
    } finally {
        connection.release();
    }

}

const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    return `${hours.padStart(2, '0')}${minutes.padStart(2, '0')}`;
}

const formatDate = (date) => {
    const [year, month, day] = date.split('-');
    return `${year}${month.padStart(2, '0')}${day.padStart(2, '0')}`;
}

export async function registerEvent(req, res) {
    const currentUserId = req.user.userId;
    const { eventId } = req.body;
    const checkEvStat = "CALL sp_check_event_reg_stat(?)";
    const querry = "CALL sp_insert_participants(?, ?, ?)";

    let values = [eventId];

    console.log("check event: ", eventId);

    //Check event auto approval
    const [rows] = await db.query(checkEvStat, values);

    const autoApprove = [String(rows[0][0].approval)];
    console.log("auto approve: ", autoApprove);

    //0 = ko auto -> pending
    //1 = auto -> registered
    let stat = 'Pending';
    if (autoApprove == '1')
        stat = 'Registered'

    let autoStat = false;
    if (autoApprove == '1')
        autoStat = true;

    values = [eventId, currentUserId, stat];

    console.log("insert participants: ", values);

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //CREATE PARTICIPANT
        const [result] = await connection.execute(querry, values);
        console.log("insert result: ", result);

        const newTotal = result[0][0].new_participants;
        const newId = result[1][0].insertId;

        //COMMIT
        if (newId) {
            await connection.commit();
            res.status(200).json({
                auto: autoStat,
                message: "Event registration success",
                new_total: newTotal
            });
        } else {
            await connection.rollback();
            res.status(500).json({
                message: "Register event failed.",
            });
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Event registration existed." });
        }
        res.status(500).json({ message: "Creation failed." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

const eventPost = async (eventId, host_name, banner, title, description, date, time, location, capacity) => {
    try {
        const newEventPost = new EventPosts({
            eventId,
            host_name,
            banner,
            title,
            description,
            date,
            time,
            location,
            capacity,
        });

        console.log("new event post: ", newEventPost);

        const savedEventPost = await newEventPost.save();

        if (savedEventPost?._id) {
            console.log("Đã lưu thành công với ID:", savedEventPost._id);
            return savedEventPost._id; // Có ID => Thành công
        }

        //Trường hợp rất hiếm: Không lỗi nhưng không có dữ liệu trả về
        return false;

    } catch (error) {
        console.error("Lỗi khi lưu event post:", error);
        return false; // Thất bại
    }
}

export async function getEventPostList(req, res) {
    const stat = 'enable';

    try {
        // Tìm bài viết theo userId
        // .sort({ createdAt: -1 }) nghĩa là sắp xếp giảm dần theo thời gian (mới nhất lên đầu)
        const data = await EventPosts.find({ status: stat })
            .sort({ createdAt: -1 })
            .limit(2);
        console.log("Event post list: ", data);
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

export async function getEventDetail(req, res) {
    const currentUserId = req.user.userId;
    const eventId = req.query.ev_id;
    console.log("call backend success");
    console.log("event id: ", eventId);

    let querry = "CALL sp_get_event_info(?)";
    let values = [eventId];

    try {
        //Get event list
        const [rows] = await db.query(querry, values);
        let result = rows[0][0];
        console.log("Get Event detail result: ", result);
        // const parse_JSON_chedule = JSON.parse(result.schedule);
        // result.schedule = parse_JSON_chedule;
        console.log(rows[0].length);
        if (rows[0].length > 0) {
            return res.status(200).json({
                success: true,
                event_info: result,
            });
        }

    } catch (error) {
        console.log("error found");
        console.log(error.message);
        return res.status(500).json({ message: "Failed to get event information." });
    }
}

export async function checkParticipant(req, res) {
    const currentUserId = req.user.userId;
    const eventId = req.query.ev_id;
    const querry = "CALL sp_check_participant_register(?, ?)";
    const values = [eventId, currentUserId];

    try {
        //Get participant info
        const [rows] = await db.query(querry, values);
        let result = rows[0][0];
        console.log("Get Participant registered result: ", result);
        console.log(rows[0].length);
        if (rows[0].length > 0) {
            return res.status(200).json({
                success: true,
                participant_info: true,
            });
        } else {
            return res.status(200).json({
                success: true,
                participant_info: false,
            });
        }
    } catch (error) {
        console.log("error found");
        console.log(error.message);
        return res.status(500).json({ message: "Failed to get event information." });
    }
}

export async function removeParticipant(req, res) {
    const currentUserId = req.user.userId;
    const eventId = req.body.ev_id;

    console.log("Removing user id: ", currentUserId);
    console.log("From event id: ", eventId);

    const querry = "CALL sp_delete_participants(?, ?)";
    const values = [eventId, currentUserId];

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
                new_total: result[0][0].new_participants,
            });
        } else {
            res.status(500).json({
                success: false,
                message: "No participants removed!"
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

export async function getVolunteersList(req, res) {
    const org_id = req.query.org_id;
    console.log("backend called");
    console.log("getting volunteers for org: ", org_id);

    let sql = "CALL sp_get_event_no_auto_approval_approved(?)";
    let values = [org_id];
    try {
        const [ev_id_list] = await db.query(sql, values);
        let volunteers_list = [];

        if (ev_id_list && ev_id_list[0].length > 0) {
            console.log("fetch result: ", ev_id_list[0]);

            const promis_volunteers_list = ev_id_list[0].map(async item => {
                const ev_id = item.ev_id;
                console.log("getting volunteers for event: ", ev_id);

                sql = "CALL sp_get_volunteers_pending(?)";
                values = [ev_id];

                const [result] = await db.query(sql, values);
                return result[0];
            })

            volunteers_list = await Promise.all(promis_volunteers_list);
        }
        console.log("volunteers list: ", volunteers_list);

        let result = [];
        volunteers_list.map(event => {
            event.map(volunteer => {
                //Chuyển đổi từ timestamp sang xx giờ trước
                const appliedTime = formatDistanceToNow(new Date(volunteer.createdAt), {
                    addSuffix: true, // Thêm chữ "trước/qua"
                    locale: vi       // Chuyển sang tiếng Việt
                });
                volunteer.createdAt = appliedTime;
                result.push(volunteer);
            })
        })

        //Sắp xếp tăng dần theo ID
        result.sort((a, b) => a.reg_id - b.reg_id);
        console.log("final result: ", result);

        res.status(200).json({
            success: true,
            volunteers_list: result
        });
    } catch (error) {
        console.log("error backend: ", error);
        res.status(500).json({ success: false, message: "something wrong happened!" });
    }
}

export async function approveVolunteer(req, res) {
    console.log("approving volunteer");
    const { reg_id } = req.body;
    console.log(reg_id);

    const sql = "CALL sp_update_participant_register(?, ?)";
    const values = [reg_id, "Registered"];

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.execute(sql, values);
        console.log("approving result: ", rows);

        if (rows.affectedRows > 0) {
            await connection.commit();
            res.status(200).json({
                success: true,
                message: "status updated"
            })
        } else {
            await connection.rollback();
            res.status(500).json({
                success: false,
                message: "nothing happended"
            })
        }

    } catch (error) {
        await connection.rollback();
        console.log("backend error: ", error);
        res.status(500).json({ success: false, message: "something wrong happened" });
    } finally {
        connection.release();
    }
}

export async function rejectVolunteer(req, res) {
    console.log("rejecting volunteer");
    const { reg_id } = req.body;
    console.log(reg_id);

    const sql = "CALL sp_update_participant_register(?, ?)";
    const values = [reg_id, "Rejected"];

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.execute(sql, values);
        console.log("rejecting result: ", rows);

        if (rows.affectedRows > 0) {
            await connection.commit();
            res.status(200).json({
                success: true,
                message: "status updated"
            })
        } else {
            await connection.rollback();
            res.status(500).json({
                success: false,
                message: "nothing happended"
            })
        }

    } catch (error) {
        await connection.rollback();
        console.log("backend error: ", error);
        res.status(500).json({ success: false, message: "something wrong happened" });
    } finally {
        connection.release();
    }
}

//ORG DASHBOARD
export async function getEventsList(req, res) {
    console.log("getting events list");
    const orgId = req.query.org_id;
    const current_page = req.query.currentPage;
    let sql = "CALL sp_get_org_event_list(?, ?)";
    const offSet = current_page * 10;
    let values = [orgId, offSet];
    console.log("values: ", values);
    try {
        const [rows] = await db.query(sql, values);
        console.log("getting events list result: ", rows[0]);
        if (rows[0].length > 0) {
            const id_list = [];

            rows[0].map(item => {
                id_list.push({ ev_id: item.ev_id });
            })
            console.log("id_list: ", id_list);

            const promise_list = id_list.map(async item => {
                sql = "CALL sp_count_participants_pending(?)";
                values = [item.ev_id];

                const [data] = await db.query(sql, values);
                return { ev_id: item.ev_id, count: data[0][0].total_participants };
            })
            const result = await Promise.all(promise_list);
            console.log("result: ", result);


            res.status(200).json({
                success: true,
                events_list: rows[0],
                events_count: result
            })
        }
    } catch (error) {
        console.log("backend error: ", error);
        res.status(500).json({ success: false, message: "something wrong happened" });
    }
}

//ALL EVENTS PAGE
export async function getAllEvents(req, res) {
    const current_page = req.query.current_page;
    const next_page = parseInt(current_page) + 1;
    const limit = 6;
    const offset = current_page * limit;

    console.log("current page is: ", current_page);
    console.log("getting next page: ", next_page);
    console.log("skipping: ", offset, " event posts");

    const data = await EventPosts.find({ status: 'enable' }) // Lọc status enable
        .sort({ createdAt: -1 })    // Mới nhất lên đầu
        .skip(offset)                 // Bỏ qua các bài cũ
        .limit(limit);              // Chỉ lấy 6 bài

    if (data) {
        res.status(200).json({
            success: true,
            current_page: current_page,
            list: data
        })
    } else {
        res.status(200).json({
            success: false,
            current_page: current_page,
            list: []
        })
    }
}

export async function getUpcomingEvent(req, res) {
    const userId = req.user.userId;
    const sql = "CALL sp_find_user_event(?)";
    const values = [userId];

    try {
        const [rows] = await db.query(sql, values);
        console.log(rows[0].length);
        if (rows[0].length > 0) {
            return res.status(200).json({
                success: true,
                list: rows[0]
            })
        } else {
            return res.status(400).json({
                success: false,
                list: null
            })
        }
    } catch (error) {
        console.log("Error found: ", error);
        return res.status(500).json({
            success: false,
            message: "something wrong happended"
        })
    }
}

export async function twoEarliestEvent(req, res) {
    const userId = req.user.userId;
    const sql = "CALL sp_two_earliest_upcoming_event(?)";
    const values = [userId];

    try {
        const [rows] = await db.query(sql, values);
        console.log(rows[0].length);
        if (rows[0].length > 0) {
            return res.status(200).json({
                success: true,
                list: rows[0]
            })
        } else {
            return res.status(400).json({
                success: false,
                list: null
            })
        }
    } catch (error) {
        console.log("Error found: ", error);
        return res.status(500).json({
            success: false,
            message: "something wrong happended"
        })
    }
}

export async function getEventVolunteer(req, res) {
    const sql = "CALL sp_get_detail_event_volunteer(?)";
    const { eventId } = req.body;
    const values = [eventId];
    console.log("getting volunteer for ev: ", eventId);
    const [rows] = await db.query(sql, values);

    if (rows[0].length > 0) {
        console.log("result getting volunteer: ", rows[0]);
        res.status(200).json({
            success: true,
            list: rows[0]
        })
    } else {
        res.status(500).json({
            success: false,
            list: null
        })
    }
}

export async function removeEventVolunteer(req, res) {
    let sql = "CALL sp_update_participant_register(?, ?)";
    const { reg_id, eventId } = req.body;
    const stat = 'Cancelled';
    let values = [reg_id, stat];
    console.log("removing volunteer for reg_id: ", reg_id);
    const [rows] = await db.query(sql, values);
    console.log("result removing volunteer: ", rows);

    if (rows.affectedRows > 0) {
        sql = "CALL sp_update_participants(?    )";
        values = [eventId];
        const [results] = await db.query(sql, values);
        res.status(200).json({
            success: true,
            list: rows[0]
        })
    } else {
        res.status(500).json({
            success: false,
            list: null
        })
    }
}
