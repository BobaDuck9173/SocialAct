import express from "express";
import { verifyToken } from "../middleware/auth.js";
import {
    deleteProfile, searchProfile, getProfile, newFollow,
    removeFollow, updateProfile, updateRole, checkFollow, getFollowers,
    switchToOrg, getOrgProfile, switchToUser
} from "../controllers/profileController.js";
import { checkDataErrors, validateData } from "../middleware/validateSignUp.js";
import { getPosts, updatePostsComments, toggleLikes } from "../controllers/homeControllers.js";
import { upload } from '../config/multer.js';


const router = express.Router();

router.get("/info", verifyToken, getProfile);
router.get("/org/info", verifyToken, getOrgProfile);
router.put("/info", verifyToken, upload.array('media'), validateData, checkDataErrors, updateProfile);
router.delete("/info", verifyToken, deleteProfile);

router.put("/role", verifyToken, updateRole);

router.get("/search", verifyToken, searchProfile);
router.get("/follow", verifyToken, checkFollow);
router.get("/followers", verifyToken, getFollowers);
router.post("/follow", verifyToken, newFollow);
router.delete("/follow", verifyToken, removeFollow);

router.get("/posts/list", verifyToken, getPosts);
router.put("/posts", verifyToken, updatePostsComments);
router.put("/posts/like", verifyToken, toggleLikes);

router.post("/organization", verifyToken, switchToOrg);
router.post("/individual", verifyToken, switchToUser);


export default router;