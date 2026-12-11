
import jwt from "jsonwebtoken";

const SocketAuth = (socket, next) => {

    const token = socket.handshake.auth.token;

    if (!token) {
        return next(new Error("Not Authenticated"));
    }

    socket.user = jwt.verify(
        token,
        process.env.JWT_SECRET || "some-random-long-string"
    );

    next();
};

export default SocketAuth;
