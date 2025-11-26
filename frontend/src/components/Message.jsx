import React from "react";

function Message({ message }) {
  const isUser = message.sender === "user";

  const buddleClasses = isUser
    ? "bg-blue-500 text-white self-end"
    : "bg-gray-200 text-black self-start";

  const containerClasses = `flex w-fill ${
    isUser ? "justify-end" : "justify-start"
  }`;

  return (
    <div className={containerClasses}>
      <div
        className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-lg shadow-md ${buddleClasses}`}>
        {message.text}
      </div>
    </div>
  );
}

export default Message;
