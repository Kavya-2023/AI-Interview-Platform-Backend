const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  generateInterview,
  submitInterview,
  getHistory,
  getInterviewById,
  deleteInterview,
} = require("../controllers/interviewController");

router.post("/generate", protect, generateInterview);
router.post("/submit/:id", protect, submitInterview);
router.get("/history", protect, getHistory);
router.get("/:id", protect, getInterviewById);
router.delete("/:id", protect, deleteInterview);

module.exports = router;
