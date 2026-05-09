const prisma = require("../prisma");

async function createSession(req, res) {
  try {
    const { batch_id, title, date, start_time, end_time } = req.body;
    if (!batch_id || !title || !date || !start_time || !end_time) {
      return res.status(400).json({
        message: "batch_id, title, date, start_time, and end_time are required.",
      });
    }

    const parsedDate = new Date(date);
    const parsedStart = new Date(start_time);
    const parsedEnd = new Date(end_time);
    if (Number.isNaN(parsedDate.getTime()) || Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime())) {
      return res.status(400).json({ message: "Invalid date/time format." });
    }
    if (parsedEnd <= parsedStart) {
      return res.status(400).json({ message: "end_time must be after start_time." });
    }

    const trainerInBatch = await prisma.batchTrainer.findUnique({
      where: {
        batchId_trainerId: {
          batchId: batch_id,
          trainerId: req.user.id,
        },
      },
    });

    if (!trainerInBatch) {
      return res.status(403).json({ message: "Trainer is not assigned to this batch." });
    }

    const session = await prisma.session.create({
      data: {
        batchId: batch_id,
        trainerId: req.user.id,
        title,
        date: parsedDate,
        startTime: parsedStart,
        endTime: parsedEnd,
      },
    });

    return res.status(201).json(session);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create session.", error: error.message });
  }
}

async function getSessions(req, res) {
  try {
    const { batch_id } = req.query;
    const where = batch_id ? { batchId: batch_id } : {};

    const sessions = await prisma.session.findMany({
      where,
      include: {
        batch: true,
        trainer: true,
        attendance: true,
      },
      orderBy: { date: 'desc' },
    });

    return res.status(200).json(sessions);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch sessions.", error: error.message });
  }
}

async function getSessionById(req, res) {
  try {
    const { id } = req.params;

    const session = await prisma.session.findUnique({
      where: { id },
      include: {
        batch: true,
        trainer: true,
        attendance: { include: { student: true } },
      },
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }

    return res.status(200).json(session);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch session.", error: error.message });
  }
}

async function updateSession(req, res) {
  try {
    const { id } = req.params;
    const { title, date, start_time, end_time } = req.body;

    const session = await prisma.session.findUnique({
      where: { id },
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }

    if (session.trainerId !== req.user.id) {
      return res.status(403).json({ message: "Only the session trainer can update it." });
    }

    const updatedSession = await prisma.session.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(date && { date: new Date(date) }),
        ...(start_time && { startTime: new Date(start_time) }),
        ...(end_time && { endTime: new Date(end_time) }),
      },
      include: { batch: true, trainer: true },
    });

    return res.status(200).json(updatedSession);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update session.", error: error.message });
  }
}

async function deleteSession(req, res) {
  try {
    const { id } = req.params;

    const session = await prisma.session.findUnique({
      where: { id },
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found." });
    }

    if (session.trainerId !== req.user.id) {
      return res.status(403).json({ message: "Only the session trainer can delete it." });
    }

    await prisma.session.delete({
      where: { id },
    });

    return res.status(200).json({ message: "Session deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete session.", error: error.message });
  }
}

async function getTrainerSessions(req, res) {
  try {
    const sessions = await prisma.session.findMany({
      where: { trainerId: req.user.id },
      include: { batch: true },
      orderBy: { startTime: "desc" },
    });
    return res.status(200).json(sessions);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch trainer sessions.", error: error.message });
  }
}

async function getStudentActiveSessions(req, res) {
  try {
    const now = new Date();
    const sessions = await prisma.session.findMany({
      where: {
        endTime: { gte: now },
        batch: {
          students: {
            some: {
              studentId: req.user.id,
            },
          },
        },
      },
      include: { batch: true },
      orderBy: { startTime: "asc" },
    });
    return res.status(200).json(sessions);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch active sessions.", error: error.message });
  }
}

module.exports = {
  createSession,
  getTrainerSessions,
  getStudentActiveSessions,
  getSessions,
  getSessionById,
  updateSession,
  deleteSession,
};
