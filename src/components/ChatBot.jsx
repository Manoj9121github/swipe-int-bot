import React, { useState, useEffect, useRef } from "react";
import { User, Cpu } from "lucide-react";

const ChatBox = ({ chat, setChat, resumeData, fullName, setEvaluation }) => {
  const [message, setMessage] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(0);
  const chatEndRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const timeLimits = { Easy: 20, Medium: 60, Hard: 120 };
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  useEffect(() => {
    if (!currentQuestion) return;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          handleSubmitAnswer("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentQuestion]);

  useEffect(() => {
    if (resumeData?.fullText && questions.length === 0) generateQuestions();
  }, [resumeData]);

  const callGemini = async (prompt) => {
    try {
      const res = await fetch(import.meta.env.VITE_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": import.meta.env.VITE_GEMINI_API_KEY,
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
    } catch (err) {
      console.error("Gemini API error:", err);
      return "No response";
    }
  };

  const generateQuestions = async () => {
    setLoading(true);
    const prompt = `
You are an interview bot for a Full Stack Developer (React + Node.js). 
Generate exactly 6 one-word concept questions:
- 2 Easy
- 2 Medium
- 2 Hard

Return ONLY a valid JSON array:
[ { "question": "State", "difficulty": "Easy" }, ... ]

Do NOT include explanation or commentary.
Candidate Info: ${JSON.stringify(resumeData)}
    `;
    const response = await callGemini(prompt);
    try {
      const jsonMatch = response.match(/\[.*\]/s);
      const generated = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      setQuestions(generated);

      if (generated.length > 0) {
        setCurrentQuestion(generated[0]);
        setTimer(timeLimits[generated[0].difficulty]);
        setChat((prev) => [
          ...prev,
          {
            sender: "Bot",
            text: `Define or explain briefly: ${generated[0].question}`,
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to parse AI questions:", response, err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = (ans) => {
    if (!currentQuestion) return;

    setAnswers((prev) => [...prev, ans]);
    setChat((prev) => [...prev, { sender: "You", text: ans }]);

    const nextIndex = questionIndex + 1;
    if (nextIndex < questions.length) {
      const nextQ = questions[nextIndex];
      setQuestionIndex(nextIndex);
      setCurrentQuestion(nextQ);
      setTimer(timeLimits[nextQ.difficulty]);
      setChat((prev) => [
        ...prev,
        { sender: "Bot", text: `Define or explain briefly: ${nextQ.question}` },
      ]);
    } else {
      finishInterview();
      setCurrentQuestion(null);
    }
  };

  const finishInterview = () => {
    const fullStackKeywords = ["React", "useEffect", "Node", "Express", "middleware", "state"];
    let fullStackScore = 0;

    answers.forEach((ans, idx) => {
      const questionText = questions[idx]?.question || "";
      if (
        fullStackKeywords.some((kw) => questionText.toLowerCase().includes(kw.toLowerCase())) &&
        ans.trim() !== ""
      ) {
        fullStackScore += 1;
      }
    });

    const totalQuestions = questions.length;
    const summary = `✅ Full-Stack Evaluation Complete. Final Score: ${fullStackScore}/${totalQuestions}`;

    setChat((prev) => [...prev, { sender: "Bot", text: summary }]);
    setEvaluation(summary);
  };

  return (
    <div className="flex flex-col w-full border rounded-2xl shadow-lg bg-white overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-3 h-96 bg-gradient-to-b from-purple-50 to-white">
        {loading && (
          <div className="px-4 py-2 rounded-2xl max-w-xs bg-purple-200 text-purple-800 font-medium shadow mb-2">
            ⏳ Loading questions...
          </div>
        )}

        {chat.map((msg, i) => (
          <div
            key={i}
            className={`flex items-start ${
              msg.sender === "You" ? "justify-end" : "justify-start"
            }`}
          >
            <div className="flex-shrink-0 mr-2">
              {msg.sender === "You" ? (
                <User className="w-6 h-6 text-green-500" />
              ) : (
                <Cpu className="w-6 h-6 text-purple-500" />
              )}
            </div>
            <div
              className={`px-4 py-2 rounded-2xl max-w-xs break-words shadow-md ${
                msg.sender === "You"
                  ? "bg-green-500 text-white hover:bg-green-600 transition"
                  : "bg-gradient-to-r from-purple-200 to-purple-100 text-purple-900"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef}></div>
      </div>

      {currentQuestion && (
        <form
          className="flex gap-2 p-4 border-t bg-gray-50"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmitAnswer(message);
            setMessage("");
          }}
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Time left: ${timer}s`}
            className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          <button
            type="submit"
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
          >
            Send
          </button>
        </form>
      )}
    </div>
  );
};

export default ChatBox;
