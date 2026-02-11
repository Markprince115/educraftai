import { getUserFromToken } from "../../../lib/jwt.js";

// Helper to extract token from request (supports Authorization header and cookies)
export async function getUserFromRequest(req) {
  // Try Authorization header first
  const authHeader = req.headers && (req.headers.authorization || req.headers.Authorization);
  let token = null;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  // Fallback to cookie named auth-token
  if (!token && req.headers && req.headers.cookie) {
    const cookies = req.headers.cookie.split(";").map((c) => c.trim());
    for (const c of cookies) {
      if (c.startsWith("auth-token=")) {
        token = c.split("=")[1];
        break;
      }
    }
  }

  if (!token) return null;

  // getUserFromToken returns the user object or null
  try {
    const user = await getUserFromToken(token);
    return user;
  } catch (err) {
    return null;
  }
}

export default getUserFromRequest;
