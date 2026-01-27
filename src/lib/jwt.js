import jwt from "jsonwebtoken";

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
// Note: This function requires Node.js runtime (not edge runtime)
// Use this only in API routes, not in middleware
export async function getUserFromToken(token) {
    // Lazy load Prisma to avoid edge runtime issues
    const { default: prisma } = await import("./prisma");
    const decoded = verifyToken(token);
    if (!decoded) return null;
    const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
    });
    return user;
}
