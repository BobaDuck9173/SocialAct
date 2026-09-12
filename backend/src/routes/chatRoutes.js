import express from "express";
import {verifyToken} from "../middleware/auth.js";
// import { startConversation, getConversations, getMessages, sendMessage} from "../controllers/chatController.js"
import { createPrivateChat, addUserToChanel, contentModeration } from "../controllers/chatController.js";

const router = express.Router();

//Hội thoại mới
router.post('/start', verifyToken, createPrivateChat);
router.post('/channel/add-user', verifyToken, addUserToChanel);
router.post('/content/moderation', verifyToken, contentModeration);

export default router;