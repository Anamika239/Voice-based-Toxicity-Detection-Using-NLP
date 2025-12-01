import { io } from "socket.io-client";

// Connect to backend
const socket = io("http://localhost:5050"); // match your backend port
export default socket;
