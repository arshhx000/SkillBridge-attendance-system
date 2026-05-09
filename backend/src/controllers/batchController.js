const crypto = require("crypto");
const prisma = require("../prisma");

function validateInvite(invite) {
  if (!invite) {
    return "Invalid invite token.";
  }
  if (!invite.isActive) {
    return "Invite token is inactive.";
  }
  if (invite.expiresAt && new Date(invite.expiresAt) < new Date()) {
    return "Invite token has expired.";
  }
  if (invite.maxUses !== null && invite.maxUses !== undefined && invite.usedCount >= invite.maxUses) {
    return "Invite token usage limit reached.";
  }
  if (invite.type !== "REUSABLE" && invite.usedCount > 0) {
    return "Invite token already used.";
  }
  return null;
}

async function createBatch(req, res) {
  try {
    const { name, institution_id } = req.body;
    if (!name) {
      return res.status(400).json({ message: "name is required." });
    }

    let resolvedInstitutionId = institution_id;
    if (req.user.role === "TRAINER" || req.user.role === "INSTITUTION") {
      if (!req.user.institutionId) {
        return res.status(403).json({ message: `${req.user.role} user is not linked to an institution.` });
      }
      resolvedInstitutionId = req.user.institutionId;
    }

    if (!resolvedInstitutionId) {
      return res.status(400).json({ message: "institution_id is required." });
    }

    const batch = await prisma.batch.create({
      data: {
        name,
        institutionId: resolvedInstitutionId,
      },
    });

    if (req.user.role === "TRAINER") {
      await prisma.batchTrainer.create({
        data: {
          batchId: batch.id,
          trainerId: req.user.id,
        },
      });
    }

    return res.status(201).json(batch);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create batch.", error: error.message });
  }
}

async function createBatchInvite(req, res) {
  try {
    const { id: batchId } = req.params;
    const { reusable = false } = req.body || {};
    const token = crypto.randomUUID();

    const batch = await prisma.batch.findUnique({ where: { id: batchId } });
    if (!batch) {
      return res.status(404).json({ message: "Batch not found." });
    }

    if (req.user.role === "TRAINER") {
      if (!req.user.institutionId) {
        return res.status(403).json({ message: "Trainer is not onboarded to an institution." });
      }

      const trainerInBatch = await prisma.batchTrainer.findUnique({
        where: {
          batchId_trainerId: {
            batchId,
            trainerId: req.user.id,
          },
        },
      });

      if (!trainerInBatch) {
        return res.status(403).json({ message: "Trainer is not assigned to this batch." });
      }
    }

    if (
      req.user.role === "INSTITUTION" &&
      req.user.institutionId &&
      req.user.institutionId !== batch.institutionId
    ) {
      return res.status(403).json({ message: "Institution user cannot invite for another institution." });
    }

    const invite = await prisma.batchInvite.create({
      data: {
        batchId,
        token,
        type: reusable ? "REUSABLE" : "ONE_TIME",
        createdById: req.user.id,
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    return res.status(201).json({
      token: invite.token,
      reusable: invite.type === "REUSABLE",
      inviteLink: `${frontendUrl}/invite/${invite.token}`,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create invite.", error: error.message });
  }
}

async function joinBatchByInvite(req, res) {
  try {
    const { id: batchId } = req.params;
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "token is required." });
    }

    const invite = await prisma.batchInvite.findUnique({ where: { token } });
    if (!invite || invite.batchId !== batchId) {
      return res.status(400).json({ message: "Invalid invite token." });
    }
    const inviteError = validateInvite(invite);
    if (inviteError) {
      return res.status(400).json({ message: inviteError });
    }

    const membership = await prisma.batchStudent.upsert({
      where: {
        batch_id_student_id: {
          batchId,
          studentId: req.user.id,
        },
      },
      update: {},
      create: {
        batchId,
        studentId: req.user.id,
      },
    });

    await prisma.batchInvite.update({
      where: { token },
      data: { usedCount: { increment: 1 } },
    });

    return res.status(201).json({ message: "Joined batch.", membership });
  } catch (error) {
    return res.status(500).json({ message: "Failed to join batch.", error: error.message });
  }
}

async function acceptInviteToken(req, res) {
  try {
    const { token } = req.params;
    const invite = await prisma.batchInvite.findUnique({ where: { token } });
    const inviteError = validateInvite(invite);
    if (inviteError) {
      return res.status(400).json({ message: inviteError });
    }

    const membership = await prisma.batchStudent.upsert({
      where: {
        batch_id_student_id: {
          batchId: invite.batchId,
          studentId: req.user.id,
        },
      },
      update: {},
      create: {
        batchId: invite.batchId,
        studentId: req.user.id,
      },
    });

    await prisma.batchInvite.update({
      where: { token },
      data: { usedCount: { increment: 1 } },
    });

    return res.status(201).json({
      message: "Invite accepted. Student assigned to batch.",
      batch_id: invite.batchId,
      membership,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to accept invite.", error: error.message });
  }
}

module.exports = {
  createBatch,
  createBatchInvite,
  joinBatchByInvite,
  acceptInviteToken,
  async getTrainerBatches(req, res) {
    try {
      const rows = await prisma.batchTrainer.findMany({
        where: { trainerId: req.user.id },
        include: { batch: true },
      });
      return res.json(rows.map((row) => row.batch));
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch trainer batches.", error: error.message });
    }
  },
  async getStudentBatches(req, res) {
    try {
      const rows = await prisma.batchStudent.findMany({
        where: { studentId: req.user.id },
        include: { batch: true },
      });
      return res.json(rows.map((row) => row.batch));
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch student batches.", error: error.message });
    }
  },
  async getInstitutionBatches(req, res) {
    try {
      const { id } = req.params;
      if (req.user.institutionId !== id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const batches = await prisma.batch.findMany({
        where: { institutionId: id },
        include: {
          trainers: {
            include: {
              trainer: {
                select: { id: true, name: true, clerkUserId: true },
              },
            },
          },
          students: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return res.json(
        batches.map((batch) => ({
          id: batch.id,
          name: batch.name,
          institution_id: batch.institutionId,
          trainer_count: batch.trainers.length,
          student_count: batch.students.length,
          trainers: batch.trainers.map((t) => t.trainer),
        })),
      );
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch institution batches.", error: error.message });
    }
  },
  async assignTrainerToBatch(req, res) {
    try {
      const { id: batchId } = req.params;
      const { trainer_id } = req.body;

      if (!trainer_id) {
        return res.status(400).json({ message: "trainer_id is required." });
      }

      const batch = await prisma.batch.findUnique({ where: { id: batchId } });
      if (!batch) {
        return res.status(404).json({ message: "Batch not found." });
      }

      if (req.user.institutionId !== batch.institutionId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const trainer = await prisma.user.findUnique({ where: { id: trainer_id } });
      if (!trainer || trainer.role !== "TRAINER") {
        return res.status(404).json({ message: "Trainer not found." });
      }

      if (trainer.institutionId !== batch.institutionId) {
        return res.status(400).json({ message: "Trainer is not part of this institution." });
      }

      const row = await prisma.batchTrainer.upsert({
        where: {
          batchId_trainerId: {
            batchId,
            trainerId: trainer_id,
          },
        },
        update: {},
        create: {
          batchId,
          trainerId: trainer_id,
        },
      });

      return res.status(201).json({ message: "Trainer assigned to batch.", assignment: row });
    } catch (error) {
      return res.status(500).json({ message: "Failed to assign trainer to batch.", error: error.message });
    }
  },
};
