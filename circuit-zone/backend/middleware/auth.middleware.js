import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        console.log(`[Auth] No token found in cookies for ${req.method} ${req.originalUrl}`);
        return res.status(401).json({ success: false, message: "Unauthorized - No Token Provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded) {
            console.log(`[Auth] Token decoding failed for ${req.method} ${req.originalUrl}`);
            return res.status(401).json({ success: false, message: "Unauthorized - Invalid Token" });
        }

        req.userId = decoded.userId;
        req.userRole = decoded.role;
        next();
    } catch (error) {
        console.error("Error in verifyToken: ", error.message);
        return res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.userRole)) {
            return res.status(403).json({ success: false, message: "Forbidden - You do not have permission" });
        }
        next();
    };
};
