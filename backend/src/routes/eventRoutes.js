import express from "express";
import { verifyToken } from "../middleware/auth.js";
import { getList, newEvent, updateTicketStatus, registerEvent, 
        getEventPostList, getEventDetail, checkParticipant, removeParticipant,
        getVolunteersList, approveVolunteer, rejectVolunteer,
        getEventsList, getAllEvents, getUpcomingEvent, twoEarliestEvent,
        getEventVolunteer, removeEventVolunteer } from "../controllers/eventController.js";
import { upload } from '../config/multer.js';

const router = express.Router();

router.get("/list", verifyToken, getList);
router.get("/post/list", verifyToken, getEventPostList);
router.get("/post/info", verifyToken, getEventDetail);
router.post("/new", verifyToken, upload.array('media'), newEvent);
router.put("/status", verifyToken, updateTicketStatus);
router.post("/detail/participant/new", verifyToken, registerEvent);
router.get("/detail/participant/check", verifyToken, checkParticipant);
router.delete("/detail/participant/remove", verifyToken, removeParticipant);

router.get("/volunteers/list", verifyToken, getVolunteersList);
router.put("/volunteers/approve", verifyToken, approveVolunteer);
router.put("/volunteers/reject", verifyToken, rejectVolunteer);

router.get("/events/list", verifyToken, getEventsList);
router.get("/all/list", verifyToken, getAllEvents);
router.get("/user/upcoming", verifyToken, getUpcomingEvent);
router.get("/user/earliest-upcoming", verifyToken, twoEarliestEvent);

router.post("/detail/volunteer/manage", verifyToken, getEventVolunteer);
router.post("/volunteer/remove", verifyToken, removeEventVolunteer);




export default router;