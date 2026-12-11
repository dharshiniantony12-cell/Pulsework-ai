
const SocketHandler = (io) => {

    io.on("connection", (socket) => {

        console.log("A user connected:", socket.id);

        // Get logged-in user's ID from JWT
        const userId = socket.user.userId || socket.user.id || socket.user._id;

        // Create a separate room for each user
        const roomName = `user_${userId}`;

        // Join the user's personal room
        socket.join(roomName);

        console.log(`User ${userId} joined room: ${roomName}`);

        // Receive message
        socket.on("sendMessage", (data) => {

            console.log("Message received:", data);

            // Send response only to this user's room
            io.to(roomName).emit("receiveMessage", {
                response: "Server received successfully",
                data: data
            });

        });

        // Disconnect
        socket.on("disconnect", () => {

            console.log("User disconnected:", socket.id);

        });

    });

};

export default SocketHandler;
