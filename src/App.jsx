import React, { useState } from "react";
import ChatBox from "./components/ChatBot";
import PdfExtract from "./components/PdfExtract";

export default function App() {
  const [resumeData, setResumeData] = useState(null);
  const [fullName, setFullName] = useState("");
  const [evaluation, setEvaluation] = useState(null); // store score and summary
  const [chat, setChat] = useState([]); // <-- lift chat state here

  return (
    <div className="min-h-screen bg-green-100 p-4">
      <h1 className="text-3xl font-bold text-center mb-6">Interview Dashboard</h1>

      <div className="flex flex-col md:flex-row gap-4 max-w-6xl mx-auto">
        {/* Left Panel */}
        <div className="md:w-1/3 bg-white rounded-2xl shadow p-4 flex flex-col gap-4">
          <PdfExtract
            onParsed={(data) => {
              setResumeData(data);
              if (data.name) setFullName(data.name);
            }}
          />

          {resumeData && (
            <div className="mt-4">
              <h2 className="text-xl font-semibold mb-2">Candidate Info</h2>
              
              <p><strong>Email:</strong> {resumeData.email || "Not found"}</p>
              <p><strong>Mobile:</strong> {resumeData.mobile || "Not found"}</p>
            </div>
          )}

          {evaluation && (
            <div className="mt-4 p-3 bg-green-100 rounded-xl">
              <h2 className="text-lg font-semibold mb-1">Evaluation Result</h2>
              <p className="text-green-800">{evaluation}</p>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="md:w-2/3">
          {resumeData ? (
            <ChatBox
              chat={chat}              // <-- pass chat state
              setChat={setChat}        // <-- pass setChat
              resumeData={resumeData}
              fullName={fullName}
              setEvaluation={setEvaluation}
            />
          ) : (
            <div className="flex items-center justify-center h-80 bg-white rounded-2xl shadow p-4 text-center text-gray-600">
              Hi Candidate, please upload your resume to start.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
