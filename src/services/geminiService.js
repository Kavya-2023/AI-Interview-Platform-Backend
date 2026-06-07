const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const generateQuestions = async (role, topic, experience = "0-2 Years", numQuestions = 5) => {
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "user",
        content: `Generate ${numQuestions} interview questions for a ${role} developer role with ${experience} of experience, focused on ${topic}.
Adjust difficulty to match the experience level. Return only a JSON array of strings, no explanation. Example: ["Q1","Q2","Q3"]`,
      },
    ],
    temperature: 0.7,
  });

  const text = completion.choices[0].message.content.trim();
  const json = text.replace(/```json|```/g, "").trim();
  return JSON.parse(json);
};

const evaluateAnswers = async (questions, answers) => {
  const qa = questions.map((q, i) => `Q: ${q}\nA: ${answers[i] || "No answer"}`).join("\n\n");

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "user",
        content: `You are an interview evaluator. Evaluate the following answers and return a JSON object with:
- score: a number from 0 to 100
- feedback: a helpful string with improvement tips

${qa}

Return only valid JSON like: {"score": 75, "feedback": "..."}`,
      },
    ],
    temperature: 0.5,
  });

  const text = completion.choices[0].message.content.trim();
  const json = text.replace(/```json|```/g, "").trim();
  return JSON.parse(json);
};

module.exports = { generateQuestions, evaluateAnswers };
