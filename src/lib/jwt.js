import jwt from "jsonwebtoken";
import prisma from "./prisma";

// JWT secret key
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

// generate token
export function generateToken(user, role) {
    const payload = {
        userId: user.id,
        email: user.email,
        role: role,
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

// verify token
export function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
}

// get user from token
export async function getUserFromToken(token) {
    const decoded = verifyToken(token);
    if (!decoded) return null;
    const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
    });
    return user;
}
