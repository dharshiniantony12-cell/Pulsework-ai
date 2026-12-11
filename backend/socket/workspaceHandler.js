
const workspaceHandler = (io, socket) => {

    // 1. Join a workspace
    socket.on("joinWorkspace", (workspaceId) => {

        const roomName = `workspace_${workspaceId}`;

        socket.join(roomName);

        console.log(
            `${socket.user.userId} joined ${roomName}`
        );

        socket.to(roomName).emit("userJoined", {
            message: "A user joined the workspace",
            userId: socket.user.userId
        });

    });


    // 2. Broadcast workspace message
    socket.on("sendWorkspaceMessage", (data) => {

        const { workspaceId, message } = data;

        const roomName = `workspace_${workspaceId}`;

        io.to(roomName).emit("receiveWorkspaceMessage", {
            userId: socket.user.userId,
            message: message,
            time: new Date()
        });

    });


    // 3. Leave a workspace
    socket.on("leaveWorkspace", (workspaceId) => {

        const roomName = `workspace_${workspaceId}`;

        socket.leave(roomName);

        socket.to(roomName).emit("userLeft", {
            userId: socket.user.userId,
            message: "A user left the workspace"
        });

    });

};

export default workspaceHandler;

