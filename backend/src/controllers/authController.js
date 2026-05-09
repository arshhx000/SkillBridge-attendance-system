const { clerkClient } = require("@clerk/clerk-sdk-node");
const prisma = require("../prisma");

const VALID_ROLES = [
  "STUDENT",
  "TRAINER",
  "INSTITUTION",
  "PROGRAMME_MANAGER",
  "MONITORING_OFFICER",
];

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
    
    // Get email from Clerk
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

    let institutionId = null;
    if (normalizedRole === "INSTITUTION") {
      const existingInstitutionUser = await prisma.user.findUnique({
        where: { clerkUserId: req.auth.userId },
        select: { institutionId: true },
      });

      if (existingInstitutionUser?.institutionId) {
        institutionId = existingInstitutionUser.institutionId;
      } else {
        const institution = await prisma.institution.create({
          data: { name: `${resolvedName}'s Institution` },
        });
        institutionId = institution.id;
      }
    }

    const dbUser = await prisma.user.upsert({
      where: { clerkUserId: req.auth.userId },
      update: {
        role: normalizedRole,
        name: resolvedName,
        email,
        ...(normalizedRole === "INSTITUTION" ? { institutionId } : {}),
      },
      create: {
        clerkUserId: req.auth.userId,
        role: normalizedRole,
        name: resolvedName,
        email,
        ...(normalizedRole === "INSTITUTION" ? { institutionId } : {}),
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
    return res.status(500).json({ message: "Sync failed.", error: error.message });
  }
}

module.exports = {
  syncUserAfterLogin,
};
