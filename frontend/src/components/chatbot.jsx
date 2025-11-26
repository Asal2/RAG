import React, { useState, useEffect, useRef } from "react";

// --- Define the API_URL for your Python backend ---
const API_URL = "http://localhost:8000";

// SendIcon component (unchanged)
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
);

function Chatbot() {
  const [messages, setMessages] = useState([
    { role: "bot", content: "Hello! Ask me anything about your documents." },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false); // To show a "thinking" state

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (inputValue.trim() === "" || isLoading) return;

    const userMessage = { role: "user", content: inputValue };
    setMessages((prevMessages) => [...prevMessages, userMessage]);

    setIsLoading(true);
    setInputValue("");

    try {
      // --- UPDATED FETCH CALL ---
      const response = await fetch(`${API_URL}/query`, {
        // Make sure this says /query
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: inputValue, // Matches 'text' in Pydantic Query model
          namespace: "global", // Matches 'namespace' in Pydantic Query model
        }),
      });

      if (!response.ok) {
        throw new Error("Something went wrong. Please try again.");
      }

      const data = await response.json();

      const botResponse = {
        role: "bot",
        content: data.answer || "I'm sorry, I couldn't find an answer.",
      };
      setMessages((prevMessages) => [...prevMessages, botResponse]);
    } catch (error) {
      const errorMessage = {
        role: "bot",
        content: error.message || "An error occurred.",
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full">
      {/* --- Message Display Area --- */}
      <div className="h-28rem overflow-y-auto mb-4 p-4 bg-gray-900 rounded-md space-y-3">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}>
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                msg.role === "user"
                  ? "bg-cyan-600 text-white"
                  : "bg-gray-700 text-gray-200"
              }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* --- NEW: Show a "thinking..." indicator --- */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-gray-700 text-gray-400">
              Thinking...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* --- Input Area --- */}
      <div className="flex space-x-3">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          className="flex-1 p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          disabled={isLoading} // Disable input while loading
        />
        <button
          onClick={handleSendMessage}
          className="p-3 bg-cyan-600 text-gray-900 font-bold rounded-md hover:bg-cyan-500 transition-colors flex items-center justify-center disabled:opacity-50"
          disabled={isLoading} // Disable button while loading
        >
          <SendIcon />
        </button>
      </div>
    </div>
  );
}

export default Chatbot;
