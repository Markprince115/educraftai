import { NextResponse } from "next/server";
import { withoutAuth } from "@/lib/api-security";
import { z } from "zod";
import prisma from "@/lib/prisma";
import crypto from "crypto";

// Verify OTP schema
const verifyOTPSchema = z.object({
  email: z.string().email("Invalid email format"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

async function handlePOST(request) {
  try {
    const body = await request.json();
    const parsedBody = verifyOTPSchema.safeParse(body);
    
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedBody.error.errors },
        { status: 400 }
      );
    }
    
    const { email, otp } = parsedBody.data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or OTP" },
        { status: 401 }
      );
    }

    // Find valid OTP for this user
    const forgotPassword = await prisma.forgotPassword.findFirst({
      where: {
        userId: user.id,
        otp,
        expiry: {
          gt: new Date(), // Not expired
        },
      },
      orderBy: {
        createdAt: 'desc', // Get the most recent one
      },
    });

    if (!forgotPassword) {
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 401 }
      );
    }

    // Generate a temporary reset token (valid for 10 minutes)
    // This token will be used to reset the password
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store reset token in the ForgotPassword record
    // We'll use the OTP field to store the reset token temporarily
    // Or better: create a new field or use a different approach
    // For simplicity, we'll delete the OTP and create a session-like record
    await prisma.forgotPassword.update({
      where: { id: forgotPassword.id },
      data: {
        otp: resetToken, // Reuse field to store reset token
        expiry: resetTokenExpiry,
      },
    });

    // Return reset token (client will use this to reset password)
    return NextResponse.json(
      { 
        message: "OTP verified successfully",
        resetToken, // Client will send this in reset password request
      },
      { status: 200 }
    );
  } catch (error) {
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
