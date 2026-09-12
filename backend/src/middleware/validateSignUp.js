import { body, validationResult } from 'express-validator';
import express from "express";

//Define the Rules
export const validateData = [
    //Uname: Letters and spaces only
    body('uname')
        .trim()
        .notEmpty().withMessage('Name is required')
        // Regex: ^ start, [A-Za-z\s] allow alphabets and whitespace, + one or more, $ end
        .matches(/^[\p{L}\s]+$/u).withMessage('Name must contain letters and spaces only'),

    //DOB: 8 digits, numbers only
    body('fortmatDob')
        .trim()
        .isLength({ min: 8, max: 8 }).withMessage('DOB must be 8 digits')
        .isNumeric({ no_symbols: true }).withMessage('DOB must contain only numbers')
        .custom((value) => {
            //Extract parts from string "ddmmyyyy"
            const day = parseInt(value.substring(0, 2), 10);
            const month = parseInt(value.substring(2, 4), 10);
            const year = parseInt(value.substring(4, 8), 10);

            //Validate Calendar Date
            //Months in JS are 0-indexed (0 = Jan, 11 = Dec)
            const dateObj = new Date(year, month - 1, day);

            //Check if JS shifted the date (e.g. Feb 31 -> Mar 3)
            if (
                dateObj.getFullYear() !== year ||
                dateObj.getMonth() !== (month - 1) ||
                dateObj.getDate() !== day
            ) {
                throw new Error('Invalid calendar date provided');
            }

            //Validate Age (Must be > 15 years old)
            const today = new Date();
            //Calculate the exact date 15 years ago from today
            const cutoffDate = new Date(
                today.getFullYear() - 15,
                today.getMonth(),
                today.getDate()
            );

            //If the user's birthday is AFTER the cutoff date, they are too young
            if (dateObj > cutoffDate) {
                throw new Error('You must be at least 15 years old');
            }

            return true;
        }),

    //Phone: Exactly 10 digits, numbers only
    body('phone')
        .trim()
        .isLength({ min: 10, max: 10 }).withMessage('Phone must be exactly 10 digits')
        .isNumeric({ no_symbols: true }).withMessage('Phone must contain only numbers'),

    //Gender: Exactly 1 digit, numbers only
    body('fortmatGender')
        .trim()
        .isLength({ min: 1, max: 1 }).withMessage('Gender must be 1 digit')
        .isNumeric({ no_symbols: true }).withMessage('Gender must be a number')
];

export const checkDataErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        console.log("error check data: ", errors);
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};
