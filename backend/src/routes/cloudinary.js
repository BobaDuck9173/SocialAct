import express from "express";
import { fileUploadResult } from '../controllers/cloudinaryController.js';
const router = express.Router();


router.post("/webhook/result", fileUploadResult);

export default router;