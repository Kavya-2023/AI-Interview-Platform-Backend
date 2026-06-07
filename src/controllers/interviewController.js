const Interview = require("../models/Interview");
const { generateQuestions, evaluateAnswers } = require("../services/geminiService");

const generateInterview = async (req, res) => {
  const { role, topic, experience, numQuestions } = req.body;
  console.log("generateInterview hit:", role, topic, experience, numQuestions);
  try {
    const questions = await generateQuestions(role, topic, experience, numQuestions);
    console.log("questions generated:", questions.length);

    const interview = await Interview.create({
      userId: req.user._id,
      role,
      topic,
      questions,
      status: "in-progress",
    });

    res.status(201).json(interview);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const submitInterview = async (req, res) => {
  const { answers } = req.body;
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: "Interview not found" });
    if (interview.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    const { score, feedback } = await evaluateAnswers(interview.questions, answers);

    interview.answers = answers;
    interview.score = score;
    interview.feedback = feedback;
    interview.status = "completed";
    await interview.save();

    res.json(interview);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(interviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: "Interview not found" });
    if (interview.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    res.json(interview);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: "Interview not found" });
    if (interview.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });
    await interview.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { generateInterview, submitInterview, getHistory, getInterviewById, deleteInterview };
