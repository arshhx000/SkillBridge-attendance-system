async function getHealth(_req, res) {
  const prisma = _req.app.locals.prisma;

  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ ok: true, db: "connected" });
  } catch (error) {
    return res.status(500).json({ ok: false, db: "disconnected", error: error.message });
  }
}

module.exports = {
  getHealth,
};
