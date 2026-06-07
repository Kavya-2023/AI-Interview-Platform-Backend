const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, required: true },
    topic: { type: String, required: true },
    questions: [{ type: String }],
    answers: [{ type: String }],
    score: { type: Number, default: null },
    feedback: { type: String, default: null },
    status: { type: String, enum: ["in-progress", "completed"], default: "in-progress" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
