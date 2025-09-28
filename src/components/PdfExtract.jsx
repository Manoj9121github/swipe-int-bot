import React, { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker&url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const PdfExtract = ({ onParsed }) => {
  const [fileName, setFileName] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      fullText += content.items.map(item => item.str).join(" ") + "\n";
    }

    // Extract email and mobile only
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}/;
    const mobileRegex = /(\+?\d{1,3}[-.\s]?)?\d{10}/;

    const parsedData = {
      fullText,
      email: fullText.match(emailRegex)?.[0] || "",
      mobile: fullText.match(mobileRegex)?.[0] || ""
    };

    onParsed(parsedData);
  };

  return (
    <div className="p-4 rounded-2xl shadow bg-white">
      <h2 className="text-xl font-bold mb-2">Upload Resume</h2>
      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="mb-2 w-full text-sm text-gray-700"
      />
      {fileName && <p className="text-green-600 font-medium">Uploaded: {fileName}</p>}
    </div>
  );
};

export default PdfExtract;
