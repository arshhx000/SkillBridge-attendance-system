const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const {
  getMe,
  updateRole,
  getInstitutionTrainers,
  assignTrainerToInstitution,
  getAssignableTrainers,
} = require("../controllers/userController");

const router = express.Router();

router.get("/me", requireAuth, getMe);
router.post("/me/role", requireAuth, updateRole);
router.get("/institutions/:id/trainers", ...requireRole("INSTITUTION"), getInstitutionTrainers);
router.post("/institutions/:id/trainers", ...requireRole("INSTITUTION"), assignTrainerToInstitution);
router.get("/trainers/assignable", ...requireRole("INSTITUTION"), getAssignableTrainers);

module.exports = router;
