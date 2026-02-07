import { NextResponse } from "next/server";
import { comparePassword, generateToken } from "@/lib/auth";
import { withoutAuth } from "@/lib/api-security";
import { z } from "zod";
import prisma from "@/lib/prisma";

// Login schema - using username instead of email
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

async function handlePOST(request) {
  try {
    const body = await request.json();
    const parsedBody = loginSchema.safeParse(body);
    
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedBody.error.errors },
        { status: 400 }
      );
    }
    
    const { username, password } = parsedBody.data;

    // Find user by username (case-insensitive)
    const user = await prisma.user.findUnique({
      where: { username: username },
    });
    
    if (!user) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    // Generate token
    const token = generateToken(user, user.role);
    
    // Create or update session in database
    await prisma.session.upsert({
      where: { token },
      update: {
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
      create: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });
    
    // Return user and token (exclude password) and set httpOnly auth cookie
    const response = NextResponse.json(
      {
        user: { 
          id: user.id, 
          username: user.username, 
          email: user.email, 
          role: user.role 
        },
        token,
      },
      { status: 200 }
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