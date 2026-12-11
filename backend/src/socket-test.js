import http from "http";
import { Server } from "socket.io";

const server = http.createServer();
const io = new Server(server);

io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);



    socket.on("sendMessage", (data) => {
        console.log("Message received:", data);
        // Broadcast the message to all connected clients
        io.emit("receiveMessage",{
            message: data.message,
            response: "Server received successfully"
        });
    });
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});