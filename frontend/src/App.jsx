import React from "react";
import Chatbot from "./components/chatbot.jsx";
import DocumentUploader from "./components/DocumentUploader.jsx"; // Import the new component

function App() {
  return (
    <div className="bg-gray-900 min-h-screen text-white flex flex-col items-center p-8">
      <h2 className="text-4xl font-bold mb-8">Document & Chat Hub</h2>

      {/* --- Main Content Area ---
        - On mobile (flex-col): Stacks them vertically
        - On large screens (lg:flex-row): Puts them side-by-side
      */}
      <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row lg:space-x-8 space-y-8 lg:space-y-0">
        {/* --- Column 1: Document Uploader --- */}
        <div className="flex-1">
          {/* This component contains both the upload box and the file list */}
          <DocumentUploader />
        </div>

        {/* --- Column 2: Chatbot --- */}
        <div className="flex-1">
          {/* Add a heading for clarity */}
          <h3 className="text-2xl font-semibold mb-4 text-center lg:text-left">
            Chatbot
          </h3>
          <Chatbot />
        </div>
      </div>
    </div>
  );
}

export default App;
