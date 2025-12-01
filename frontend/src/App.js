import React, { useEffect, useState } from "react";
import "./App.css";
import bgImage from "./components/cs1.jpg";

function App() {
  const [messages, setMessages] = useState([]);

  const fetchMessages = () => {
    fetch("http://localhost:5001/messages")
      .then((res) => res.json())
      .then((data) => {
        if (data.messages) {
          // Only show messages with severity not "None"
          const filteredMessages = data.messages
            .filter((msg) => msg.severity && msg.severity !== "None")
            .reverse();
          setMessages(filteredMessages);
        }
      })
      .catch((err) => console.log("Error fetching messages:", err));
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="app-container"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="overlay">
        <header className="app-header">Game Voice Toxicity Dashboard</header>
        <div className="table-container">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Text</th>
                <th>Flagged</th>
                <th>Severity</th>
                <th>Toxicity Score</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg, idx) => (
                <tr key={idx} className={msg.flagged ? "flagged" : ""}>
                  <td>{msg.time}</td>
                  <td>{msg.text}</td>
                  <td>{msg.flagged ? "⚠️" : "✔️"}</td>
                  <td>{msg.severity}</td>
                  <td>{msg.toxicity_score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;
