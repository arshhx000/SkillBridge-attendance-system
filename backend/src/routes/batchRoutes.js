const express = require("express");
const requireRole = require("../middleware/requireRole");
const {
  createBatch,
  createBatchInvite,
  joinBatchByInvite,
  acceptInviteToken,
  getTrainerBatches,
  getStudentBatches,
  getInstitutionBatches,
  assignTrainerToBatch,
} = require("../controllers/batchController");

const router = express.Router();

router.post("/batches", ...requireRole("TRAINER", "INSTITUTION"), createBatch);
router.post("/batches/:id/invite", ...requireRole("TRAINER"), createBatchInvite);
router.post("/batches/:id/join", ...requireRole("STUDENT"), joinBatchByInvite);
router.post("/invites/:token/accept", ...requireRole("STUDENT"), acceptInviteToken);
router.get("/trainer/batches", ...requireRole("TRAINER"), getTrainerBatches);
router.get("/student/batches", ...requireRole("STUDENT"), getStudentBatches);
router.get("/institutions/:id/batches", ...requireRole("INSTITUTION"), getInstitutionBatches);
router.post("/batches/:id/trainers", ...requireRole("INSTITUTION"), assignTrainerToBatch);

module.exports = router;
