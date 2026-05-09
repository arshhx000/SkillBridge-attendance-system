const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");

const router = express.Router();

router.get("/trainer/dashboard", requireAuth, requireRole("TRAINER"), (req, res) => {
  return res.json({
    message: "Trainer access granted.",
    user: req.dbUser,
  });
});

router.get("/admin/ops", requireAuth, requireRole("PROGRAMME_MANAGER", "MONITORING_OFFICER"), (req, res) => {
  return res.json({
    message: "Ops access granted.",
    user: req.dbUser,
  });
});

module.exports = router;
