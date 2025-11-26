import React, { useState, useEffect } from "react";

// The URL of our backend server
const API_URL = "http://localhost:8000";

function DocumentUploader() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [message, setMessage] = useState("");

  const fetchFiles = async () => {
    try {
      const response = await fetch(`${API_URL}/files`);
      if (!response.ok) throw new Error("Failed to fetch files.");
      const files = await response.json();
      setUploadedFiles(files);
    } catch (error) {
      console.error(error);
      setMessage("Could not fetch files.");
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first.");
      return;
    }

    if (uploadedFiles.includes(selectedFile.name)) {
      setMessage(
        `The file "${selectedFile.name}" already exists. Upload a new file.`
      );
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    setMessage("Uploading...");
    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Upload failed.");
      }

      const result = await response.json();
      setMessage(`File uploaded successfully: ${result.filename}`);
      setSelectedFile(null);
      if (document.getElementById("fileInput")) {
        document.getElementById("fileInput").value = null;
      }
      fetchFiles();
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Upload failed. Please try again.");
    }
  };

  return (
    // This component now returns its two main cards
    <div className="flex flex-col gap-8 w-full">
      {/* --- Upload Section --- */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
        <h3 className="text-2xl font-semibold mb-4">Add a New Document</h3>
        <div className="flex items-center space-x-4">
          <input
            id="fileInput"
            type="file"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-400
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-cyan-600 file:text-gray-900
              hover:file:bg-cyan-500"
          />
          <button
            onClick={handleUpload}
            className="px-6 py-2 bg-cyan-600 text-gray-900 font-bold rounded-md hover:bg-cyan-500 transition-colors whitespace-nowrap">
            Upload
          </button>
        </div>
        {message && <p className="mt-4 text-cyan-400">{message}</p>}
      </div>

      {/* --- File List Section --- */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-semibold">Uploaded Documents</h3>
          <button
            onClick={fetchFiles}
            className="px-4 py-1 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-500 transition-colors text-sm">
            Refresh List
          </button>
        </div>
        {uploadedFiles.length === 0 ? (
          <p className="text-gray-400">No documents uploaded yet.</p>
        ) : (
          // Added max-height and overflow-y-auto to this list
          <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {uploadedFiles.map((file, index) => (
              <li key={index} className="bg-gray-900 p-3 rounded-md">
                <a
                  href={`${API_URL}/uploads/${file}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 hover:underline break-all">
                  {file}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default DocumentUploader;
