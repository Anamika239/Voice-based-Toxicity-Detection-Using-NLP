import { useEffect, useState } from "react";
import io from "socket.io-client";
import Dashboard from "./components/Dashboard";

const socket = io("http://localhost:5000"); // backend URL

function App() {
  const [messages,setMessages] = useState([]);

  useEffect(()=>{
    socket.on("new_message",(data)=>{
      setMessages(prev=>[...prev.slice(-9), data]); // last 10 messages
    });
  },[]);

  return <Dashboard messages={messages} />;
}

export default App;
