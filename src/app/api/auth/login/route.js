import { NextResponse } from "next/server";
import { comparePassword, generateToken } from "@/lib/auth";
import { withoutAuth } from "@/lib/api-security";
import { z } from "zod";
import prisma from "@/lib/prisma";

// Login schema
const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

async function handlePOST(request) {
  const body = await request.json();
  const parsedBody = loginSchema.safeParse(body);
  
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsedBody.error.errors },
      { status: 400 }
    );
  }
  
  const { email, password } = parsedBody.data;

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
  });
  
  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  // Compare password
  const isPasswordValid = await comparePassword(password, user.password);
  
  if (!isPasswordValid) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  // Generate token
  const token = generateToken(user, user.role);
  
  // Create or update session in database
  const session = await prisma.session.upsert({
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
  
  // Return user and token (exclude password)
  return NextResponse.json(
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
}

export const POST = withoutAuth(handlePOST);