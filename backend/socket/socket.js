
import { io } from "socket.io-client";

const socket = io("http://localhost:3000", {
    autoConnect: false,
    auth: (callback) => {
        callback({
            token: localStorage.getItem("token")
        });
    }
});

socket.on("connect", () => {
    console.log("Socket Connected:", socket.id);
});

socket.on("connect_error", (error) => {
    console.log("Socket Error:", error.message);
});

export default socket;
