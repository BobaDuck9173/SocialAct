import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
dotenv.config();

let code;
let expiresAt;

export async function sendOTP(req, res) {
    try {
        //create 6 digit OTP
        const email = req.query.email;
        code = Math.floor(100000 + Math.random() * 900000).toString();
        expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 1min - min - sec - millisec

        console.log(code);

        //send via email
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
        });
        console.log(`user: ${process.env.MAIL_USER}`);
        console.log(`pass: ${process.env.MAIL_PASS}`);

        await transporter.sendMail({
            from: `Social Act <${process.env.MAIL_USER}>`,
            to: email,
            subject: "OTP",
            text: `Your verification OTP is: ${code}`,
        });

        //success
        res.status(200).json();

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

export async function verifyOTP(req, res) {
    try {
        const { otpString } = req.body;

        console.log("otp: " + otpString);
        const now = new Date(Date.now());
        console.log("expireAt: " + expiresAt);
        console.log("now : " + now);

        let token;

        //check expires
        if (now >= expiresAt)
            res.status(400).json({ result: "OTP expired" });

        //OTP does not match
        else if (otpString != code)
            res.status(400).json({ result: "Invalid OTP" });
        else {
            //OTP match and check whether user exists for registration
            const { email } = req.body;
            const [email_exsists, user_id] = await verifyUserExist(email);
            if (email_exsists) {

                //JWT TOKEN
                token = jwt.sign(
                    {
                        userId: user_id,
                        email: email
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: '30d' } // Token expires in 30 days
                );

                //RESPONSE
                res.status(200).json({
                    message: "OTP valid",
                    user: "User already exists",
                    jwt: token,
                    userId: user_id
                    //sign-in --> navigate to home page
                });
            }
            else
                res.status(201).json({
                    message: "OTP valid",
                    user: "User not found"

                    //sign-up --> navigate to sign-up page
                });
        }

    } catch (err) {
        res.status(500).json({ error: err.message });
        console.log(err);
    }
}

async function verifyUserExist(email) {
    //result is a table
    const [rows] = await db.query("CALL sp_check_email_exists(?)", [email]);

    //first row select
    const userFound = rows[0][0];
    if (userFound) {
        //User exists, return the ID
        return [true, userFound.user_id];
    } else {
        //No user found return null
        return [false, ""];
    }
}

export async function signUp(req, res) {
    const { uname, fortmatDob, fortmatGender, phone, email } = req.body;
    const uvalues = [uname, fortmatDob, fortmatGender, phone];

    const insUser = 'CALL sp_AddUser(?, ?, ?, ?)';
    const insAcc = 'CALL sp_AddAccount(?, ?)';

    let token;

    //START A NEW TRANSACTION
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //INSERT USER
        const [rows] = await connection.execute(insUser, uvalues);
        const newUserId = rows[0][0].newUserId;

        console.log("new UserId is: " + newUserId);

        //INSERT ACCOUNT
        const avalues = [newUserId, email];
        await connection.execute(insAcc, avalues);

        //COMMIT
        await connection.commit();

        //JWT TOKEN
        token = jwt.sign(
            {
                userId: newUserId,
                email: email
            },
            process.env.JWT_SECRET,
            { expiresIn: '30d' } // Token expires in 30 days
        );

        console.log("token: " + token);

        res.status(201).json({
            success: true,
            message: "User and Account created!",
            jwt: token,
            userId: newUserId
        });
    } catch (error) {
        await connection.rollback();
        console.log("error found");
        console.log(error.message);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "User already exists." });
        }
        res.status(500).json({ message: "Registration failed." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function checkVerifyStatus(req, res) {
    const org_id = req.query.orgId;
    const sql = "CALL sp_check_org_verify_stat(?)";
    const values = [org_id];

    try {
        const [rows] = await db.query(sql, values);
        console.log("org verify status getting result: ", rows);

        if (rows && rows[0].length > 0) {
            return res.status(200).json({
                success: true,
                message: "Success checking org verify status",
                verify_status: rows[0][0].verify_status,
            });
        }
    } catch (error) {
        console.log("Error found: ", error);
        return res.status(500).json({
            success: false,
            message: "Error checking org verify status"
        });
    }
}

export async function createOrganisation(req, res) {
    const userId = req.user.userId;
    const { formData } = req.body;
    const sql = "CALL sp_create_organization(?, ?, ?, ?, ?)";
    const org_name = formData.orgName;
    const org_code = formData.taxCode;
    const address = formData.orgAddress;
    const url = '';
    const values = [userId, org_name, address, url, org_code];

    console.log("Creating organisation with data: ", formData);
    console.log("Inserting into database with values: ", values);

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        //REMOVE FOLLOWS
        const [result] = await connection.execute(sql, values);
        console.log("Database insertion result: ", result);
        const org_id = result[0][0].newUserId;
        //COMMIT
        if (org_id) {
            await connection.commit();
            res.status(201).json({
                success: true,
                inserted_id: org_id,
            });
        } else {
            await connection.rollback();
            res.status(500).json({
                success: false,
                message: "No insertions made!"
            })
        }

    } catch (error) {
        await connection.rollback();
        console.log("error found: ", error);
        res.status(500).json({ message: "insertion failed." });
    } finally {
        //Release Connection 
        connection.release();
    }
}

export async function getUserKyc(req, res) {

}

export async function getOrgKyc(req, res) {
    const sql = "CALL sp_get_org_kyc";
    const [rows] = await db.query(sql);
    if (rows[0].length > 0) {
        res.status(200).json({
            success: true,
            list: rows[0]
        })
    } else {
        res.status(500).json({
            success: false,
            list: []
        })
    }
}