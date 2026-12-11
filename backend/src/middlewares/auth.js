
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

const requireAuth = (req, res, next) => {
    try {
        // Check whether Authorization header exists
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message: "Login required: Authorization header missing"
            });
        }

        // Check Bearer token format
        if (!authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Invalid authorization format. Use Bearer token."
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "JWT token is missing"
            });
        }

        if (!JWT_SECRET) {
            console.error("JWT_SECRET is missing in .env");

            return res.status(500).json({
                message: "Authentication configuration error"
            });
        }

        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);

        // Attach logged-in user details
        req.user = decoded;

        console.log("Authenticated user:", decoded.userId);

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

export default requireAuth;
