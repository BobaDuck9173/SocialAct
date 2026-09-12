import express from "express";
import { checkRole } from "../controllers/profileController.js";
import {verifyToken} from "../middleware/auth.js";
import { createPosts, getHomePosts, checkIsOrg } from "../controllers/homeControllers.js";
import { upload } from '../config/multer.js';

const router = express.Router();

// router.get("/uname", verifyToken, getName);
router.get("/role", verifyToken, checkRole);
router.post("/posts", verifyToken, upload.array('media'), createPosts);

router.get("/home/posts/list", verifyToken, getHomePosts);
router.get("/home/check-is-org", verifyToken, checkIsOrg);


export default router;