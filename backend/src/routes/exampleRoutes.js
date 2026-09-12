import express from "express";
import { getProfile } from "../controllers/exampleControllers.js";
import {verifyToken} from "../middleware/auth.js";

const router = express.Router();

router.get("/profile", verifyToken, getProfile);

export default router;