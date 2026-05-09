const express = require("express");
const requireRole = require("../middleware/requireRole");
const { createSession, getTrainerSessions, getStudentActiveSessions } = require("../controllers/sessionController");

const router = express.Router();

router.post("/sessions", ...requireRole("TRAINER"), createSession);
router.get("/sessions/trainer", ...requireRole("TRAINER"), getTrainerSessions);
router.get("/sessions/active", ...requireRole("STUDENT"), getStudentActiveSessions);

module.exports = router;
