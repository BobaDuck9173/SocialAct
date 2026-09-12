import { body, validationResult} from 'express-validator';
import express from "express";

//Define the Rules (Export an Array)
export const validateOTP = [
    body('otpString')
        .trim()
        .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits long')
        .isNumeric({ no_symbols: true }).withMessage('OTP must contain only numbers')
];

export const checkOTPErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};
