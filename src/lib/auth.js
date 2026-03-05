import bcrypt from "bcryptjs";
import { cookies } from 'next/headers';
import { getUserFromToken } from './jwt';

/**
 * Hash password using bcryptjs
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
export async function hashPassword(password) {
  try {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  } catch (error) {
    // Don't log password or sensitive data
    if (process.env.NODE_ENV === "development") {
      console.error("Error hashing password:", error.message);
    }
    throw new Error("Failed to hash password");
  }
}

/**
 * Compare plain text password with hashed password
 * @param {string} password - Plain text password
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} True if password matches, false otherwise
 */
export async function comparePassword(password, hashedPassword) {
  try {
    return await bcrypt.compare(password, hashedPassword);
  } catch (error) {
    // Don't log password or sensitive data
    if (process.env.NODE_ENV === "development") {
      console.error("Error comparing passwords:", error.message);
    }
    return false;
  }
}

/**
 * Validate password strength
 * Requirements: At least 8 characters, 1 uppercase, 1 number, 1 special character
 * @param {string} password - Password to validate
 * @returns {Object} { isValid: boolean, message: string }
 */
export function validatePasswordStrength(password) {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (password.length < minLength) {
    return {
      isValid: false,
      message: `Password must be at least ${minLength} characters long`,
    };
  }

  if (!hasUpperCase) {
    return {
      isValid: false,
      message: "Password must contain at least one uppercase letter",
    };
  }

  if (!hasLowerCase) {
    return {
      isValid: false,
      message: "Password must contain at least one lowercase letter",
    };
  }

  if (!hasNumbers) {
    return {
      isValid: false,
      message: "Password must contain at least one number",
    };
  }

  if (!hasSpecialChar) {
    return {
      isValid: false,
      message: "Password must contain at least one special character",
    };
  }

  return {
    isValid: true,
    message: "Password is strong",
  };
}

export const getUserAuth = async (username, email, password) => {
  const cookieStore = cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  const user = await getUserFromToken(token);
  if (!user) return null;
  return user;
}


/**
 * Generate token (imported from jwt.js for convenience)
 */
export { generateToken } from "./jwt";

/**
 * Verify token (imported from jwt.js for convenience)
 */
export { verifyToken, getUserFromToken } from "./jwt";
