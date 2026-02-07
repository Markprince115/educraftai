import { NextResponse } from "next/server";
import { hashPassword, generateToken, validatePasswordStrength } from "@/lib/auth";
import { withoutAuth } from "@/lib/api-security";
import { z } from "zod";
import prisma from "@/lib/prisma";

// Signup schema with enhanced validation
const signupSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must not exceed 20 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, underscores, and hyphens"),
  email: z.string()
    .email("Invalid email format"),
  password: z.string()
    .min(8, "Password must be at least 8 characters"),
});

async function handlePOST(request) {
  try {
    const body = await request.json();
    const parsedBody = signupSchema.safeParse(body);
    
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedBody.error.errors },
        { status: 400 }
      );
    }
    
    const { username, email, password } = parsedBody.data;

    // Validate password strength
    const passwordStrength = validatePasswordStrength(password);
    if (!passwordStrength.isValid) {
      return NextResponse.json(
        { 
          error: "Password does not meet security requirements",
          details: passwordStrength.message 
        },
        { status: 400 }
      );
    }

    // Check if user already exists (optimized query with select)
    const existingUser = await prisma.user.findFirst({
      where: { 
        OR: [
          { email: email.toLowerCase() },
          { username: username.toLowerCase() }
        ]
      },
      select: {
        email: true,
        username: true,
      },
    });
    
    if (existingUser) {
      const field = existingUser.email === email.toLowerCase() ? "email" : "username";
      return NextResponse.json(
        { error: `User with this ${field} already exists` },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create user in database with default USER role
    const newUser = await prisma.user.create({
      data: {
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        password: hashedPassword,
        role: "USER",
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
      },
    });

    // Generate token
    const token = generateToken(newUser, newUser.role);

    // Create session in database
    await prisma.session.create({
      data: {
        userId: newUser.id,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });
    
    // Return user and token (exclude password) and set httpOnly auth cookie
    const response = NextResponse.json(
      {
        message: "User registered successfully",
        user: { 
          id: newUser.id, 
          username: newUser.username, 
          email: newUser.email, 
          role: newUser.role 
        },
        token,
      },
      { status: 201 }
    );

    // Secure auth cookie for dashboard & API protection
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error) {
    // Don't log sensitive data
    return NextResponse.json(
      {
        error: "Internal server error",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

export const POST = withoutAuth(handlePOST);
