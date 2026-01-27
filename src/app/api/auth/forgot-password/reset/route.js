import { NextResponse } from "next/server";
import { withoutAuth } from "@/lib/api-security";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword, validatePasswordStrength } from "@/lib/auth";

// Reset password schema
const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email format"),
  resetToken: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

async function handlePOST(request) {
  try {
    const body = await request.json();
    const parsedBody = resetPasswordSchema.safeParse(body);
    
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedBody.error.errors },
        { status: 400 }
      );
    }
    
    const { email, resetToken, newPassword } = parsedBody.data;

    // Validate password strength
    const passwordStrength = validatePasswordStrength(newPassword);
    if (!passwordStrength.isValid) {
      return NextResponse.json(
        { 
          error: "Password does not meet security requirements",
          details: passwordStrength.message 
        },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or reset token" },
        { status: 401 }
      );
    }

    // Find valid reset token
    const forgotPassword = await prisma.forgotPassword.findFirst({
      where: {
        userId: user.id,
        otp: resetToken, // We stored the reset token in the otp field
        expiry: {
          gt: new Date(), // Not expired
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!forgotPassword) {
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 401 }
      );
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update user password
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
      },
    });

    // Delete all forgot password records for this user (cleanup)
    await prisma.forgotPassword.deleteMany({
      where: {
        userId: user.id,
      },
    });

    // Invalidate all existing sessions for security
    await prisma.session.deleteMany({
      where: {
        userId: user.id,
      },
    });

    return NextResponse.json(
      { 
        message: "Password reset successfully. Please login with your new password." 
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
