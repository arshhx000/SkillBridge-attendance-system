const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { syncUserAfterLogin } = require("../controllers/authController");

const router = express.Router();

router.post("/auth/sync-user", requireAuth, syncUserAfterLogin);

module.exports = router;
