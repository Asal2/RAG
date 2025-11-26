import React, { useEffect, useRef } from "react";
import Message from "./Message.jsx";

function ChatWindow({ messages, isLoading }) {
  const lastMessage = useRef(null);

  useEffect(() => {
    lastMessage.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
      <div className="flex flex-col space-y-4">
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-900 p-3 rounded-lg shadow-md">
              <span className="animate-pulse">Thinking....</span>
            </div>
          </div>
        )}
        <div ref={lastMessage} />
      </div>
    </div>
  );
}

export default ChatWindow;
