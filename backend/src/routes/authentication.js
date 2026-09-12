import express from "express";
import { sendOTP, verifyOTP, signUp, checkVerifyStatus, createOrganisation, getOrgKyc } from "../controllers/authenticationController.js";
import { checkOTPErrors, validateOTP } from "../middleware/validateOTP.js";
import { checkDataErrors, validateData } from "../middleware/validateSignUp.js";
import { createPaymentLink, cancelPaymentLink, handlePayOSWebhook } from "../controllers/paymentController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/send-otp", sendOTP);
router.post("/verify-otp", validateOTP, checkOTPErrors, verifyOTP);
router.post("/sign-up", validateData, checkDataErrors, signUp);

router.post("/organisation/create", verifyToken, createOrganisation);

router.post("/verify/payment/create", verifyToken, createPaymentLink);
router.post("/verify/payment/cancel", verifyToken, cancelPaymentLink);
router.post("/verify/payment/payos", handlePayOSWebhook);
router.get("/verify/payment/user", verifyToken, checkVerifyStatus);

router.get("/kyc/org", verifyToken, getOrgKyc);


export default router;