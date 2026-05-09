const { clerkClient } = require("@clerk/clerk-sdk-node");
const prisma = require("../prisma");

const VALID_ROLES = [
  "STUDENT",
  "TRAINER",
  "INSTITUTION",
  "PROGRAMME_MANAGER",
  "MONITORING_OFFICER",
];

async function getMe(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { clerkUserId: req.auth.userId },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch user.", error: error.message });
  }
}

async function updateRole(req, res) {
  const { role } = req.body;
  const normalizedRole = String(role || "").toUpperCase();

  if (!VALID_ROLES.includes(normalizedRole)) {
    return res.status(400).json({
      message: "Invalid role.",
      allowedRoles: VALID_ROLES,
    });
  }

  try {
    const user = await prisma.user.update({
      where: { clerkUserId: req.auth.userId },
      data: { role: normalizedRole },
    });

    await clerkClient.users.updateUserMetadata(req.auth.userId, {
      publicMetadata: { role: normalizedRole },
    });

    return res.json({ message: "Role updated successfully.", user });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update role.", error: error.message });
  }
}

async function syncUserAfterLogin(req, res) {
  const { role, name } = req.body;
  const normalizedRole = String(role || "").toUpperCase();

  if (!VALID_ROLES.includes(normalizedRole)) {
    return res.status(400).json({
      message: "Invalid role.",
      allowedRoles: VALID_ROLES,
    });
  }

  try {
    const clerkUser = await clerkClient.users.getUser(req.auth.userId);
    const email =
      clerkUser.emailAddresses?.[0]?.emailAddress ||
      clerkUser.primaryEmailAddress?.emailAddress;

    if (!email) {
      return res.status(400).json({ message: "User email not found in Clerk." });
    }

    const resolvedName =
      name ||
      `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
      clerkUser.username ||
      email ||
      "User";

    const dbUser = await prisma.user.upsert({
      where: { clerkUserId: req.auth.userId },
      update: {
        role: normalizedRole,
        name: resolvedName,
        email,
      },
      create: {
        clerkUserId: req.auth.userId,
        role: normalizedRole,
        name: resolvedName,
        email,
      },
    });

    await clerkClient.users.updateUserMetadata(req.auth.userId, {
      publicMetadata: { role: normalizedRole },
    });

    return res.json({
      message: "User synced successfully.",
      user: dbUser,
    });
  } catch (error) {
    console.error("sync-user error:", error);
    return res.status(500).json({
      message: "Sync failed.",
      error: error.message,
    });
  }
}

module.exports = {
  getMe,
  updateRole,
  syncUserAfterLogin,
  async getInstitutionTrainers(req, res) {
    try {
      const { id } = req.params;
      if (req.user.institutionId !== id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const trainers = await prisma.user.findMany({
        where: {
          institutionId: id,
          role: "TRAINER",
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          institutionId: true,
        },
        orderBy: { name: "asc" },
      });

      return res.json(trainers);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch trainers.", error: error.message });
    }
  },
  async assignTrainerToInstitution(req, res) {
    try {
      const { id } = req.params;
      if (req.user.institutionId !== id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { trainer_id, trainer_email } = req.body;
      if (!trainer_id && !trainer_email) {
        return res.status(400).json({ message: "trainer_id or trainer_email is required." });
      }

      const trainer = trainer_id
        ? await prisma.user.findUnique({ where: { id: trainer_id } })
        : await prisma.user.findUnique({ where: { email: String(trainer_email).toLowerCase() } });
      if (!trainer || trainer.role !== "TRAINER") {
        return res.status(404).json({ message: "Trainer not found." });
      }

      const updated = await prisma.user.update({
        where: { id: trainer.id },
        data: { institutionId: id },
      });

      return res.json({ message: "Trainer assigned to institution.", trainer: updated });
    } catch (error) {
      return res.status(500).json({ message: "Failed to assign trainer.", error: error.message });
    }
  },
  async getAssignableTrainers(req, res) {
    try {
      const trainers = await prisma.user.findMany({
        where: {
          role: "TRAINER",
          OR: [
            { institutionId: null },
            { institutionId: req.user.institutionId },
          ],
        },
        select: {
          id: true,
          name: true,
          email: true,
          institutionId: true,
        },
        orderBy: { name: "asc" },
      });
      return res.json(trainers);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch assignable trainers.", error: error.message });
    }
  },
};
