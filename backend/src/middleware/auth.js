import jwt from "jsonwebtoken";
import express from "express";
import dotenv from "dotenv";
dotenv.config();

export function verifyToken(req, res, next) {
    //Get the token from the Headers
    //"Authorization: Bearer <token>"
    const authHeader = req.headers['authorization'];
    const token =  authHeader && authHeader.split(' ')[1];// Get the part after "Bearer"\
    
    if (!token) {
        console.log("No token provided");
        return res.status(401).json({ message: "Access Denied: No Token Provided" });
    }

    //Verify the token
    jwt.verify(token, process.env.JWT_SECRET, (err, decodedUser) => {
        if (err) {
            return res.status(403).json({ message: "Invalid or Expired Token" });
        }

        //Attach user info to the Request object
        //In next function, use 'req.user.userId'
        req.user = decodedUser;
        next();
    });
}