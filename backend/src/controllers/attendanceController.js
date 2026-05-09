const prisma = require("../prisma");

async function markAttendance(req, res) {
  try {
    const { session_id, status } = req.body;
    if (!session_id || !status) {
      return res.status(400).json({ message: "session_id and status are required." });
    }

    const normalizedStatus = String(status).toUpperCase();
    if (!["PRESENT", "ABSENT", "LATE"].includes(normalizedStatus)) {
      return res.status(400).json({ message: "Invalid status." });
    }

    const session = await prisma.session.findUnique({
      where: { id: session_id },
      select: { id: true, batchId: true, startTime: true, endTime: true },
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }

    const now = new Date();
    if (now < session.startTime || now > session.endTime) {
      return res.status(400).json({ message: "Session is not active right now." });
    }

    const membership = await prisma.batchStudent.findUnique({
      where: {
        batchId_studentId: {
          batchId: session.batchId,
          studentId: req.user.id,
        },
      },
    });

    if (!membership) {
      return res.status(403).json({ message: "Student is not enrolled in this batch." });
    }

    const existing = await prisma.attendance.findFirst({
      where: { sessionId: session_id, studentId: req.user.id },
    });

    let attendance;
    if (existing) {
      attendance = await prisma.attendance.update({
        where: { id: existing.id },
        data: { status: normalizedStatus, markedAt: now },
      });
    } else {
      attendance = await prisma.attendance.create({
        data: {
          sessionId: session_id,
          studentId: req.user.id,
          status: normalizedStatus,
        },
      });
    }

    return res.status(201).json({ message: "Attendance marked.", attendance });
  } catch (error) {
    return res.status(500).json({ message: "Failed to mark attendance.", error: error.message });
  }
}

async function getSessionAttendance(req, res) {
  try {
    const { id } = req.params;

    const session = await prisma.session.findUnique({
      where: { id },
      include: {
        attendance: {
          include: {
            student: {
              select: { id: true, name: true, clerkUserId: true, role: true },
            },
          },
        },
      },
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }
    if (session.trainerId !== req.user.id) {
      return res.status(403).json({ message: "Forbidden. You can only view attendance for your sessions." });
    }

    return res.json({
      session_id: session.id,
      title: session.title,
      date: session.date,
      attendance: session.attendance,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch attendance.", error: error.message });
  }
}

module.exports = {
  markAttendance,
  getSessionAttendance,
};
