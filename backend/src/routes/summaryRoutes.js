const express = require("express");
const requireRole = require("../middleware/requireRole");
const {
  getBatchSummary,
  getInstitutionSummary,
  getProgrammeSummary,
  getInstitutionsSummary,
} = require("../controllers/summaryController");

const router = express.Router();

router.get("/batches/:id/summary", ...requireRole("INSTITUTION"), getBatchSummary);
router.get("/institutions/:id/summary", ...requireRole("PROGRAMME_MANAGER"), getInstitutionSummary);
router.get("/institutions/summary", ...requireRole("PROGRAMME_MANAGER", "MONITORING_OFFICER"), getInstitutionsSummary);
router.get("/programme/summary", ...requireRole("PROGRAMME_MANAGER", "MONITORING_OFFICER"), getProgrammeSummary);

module.exports = router;
