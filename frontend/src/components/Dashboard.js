import React, { useEffect, useState } from "react";
import io from "socket.io-client";
import "../App.css";

const socket = io("http://localhost:5000");

export default function Dashboard() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on("new_message", (data) => {
      setMessages((prev) => [data, ...prev]);
    });

    return () => socket.off("new_message");
  }, []);

  return (
    <div className="dashboard-container">
      {messages.length === 0 && <p>No messages yet...</p>}
      {messages.map((msg, idx) => (
        <div
          key={idx}
          className={`message-card ${msg.offensive ? "offensive" : ""}`}
        >
          <p><strong>{msg.text}</strong></p>
          {msg.offensive && <p>⚠️ Offensive detected!</p>}
        </div>
      ))}
    </div>
  );
}
