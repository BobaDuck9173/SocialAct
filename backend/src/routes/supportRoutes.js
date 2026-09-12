import express from "express";
import {verifyToken} from "../middleware/auth.js";
import { getHistory, getList, newTicket, updateStatus, getTicketMessages } from "../controllers/supportController.js";

const router = express.Router();

router.get("/pending", verifyToken, getList);
router.get("/processing", verifyToken, getList);
router.get("/history", verifyToken, getList)
router.post("/ticket", verifyToken, newTicket);
router.put("/ticket", verifyToken, updateStatus);
router.get('/ticket/messages', verifyToken, getTicketMessages);
// router.post('/ticket/messages', verifyToken, createTicketMessage);

export default router;