const express = require("express");
const requireRole = require("../middleware/requireRole");
const { markAttendance, getSessionAttendance } = require("../controllers/attendanceController");

const router = express.Router();

router.post("/attendance/mark", ...requireRole("STUDENT"), markAttendance);
router.get("/sessions/:id/attendance", ...requireRole("TRAINER"), getSessionAttendance);

module.exports = router;
