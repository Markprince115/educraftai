import { NextResponse } from "next/server";
import { withoutAuth } from "@/lib/api-security";
import { z } from "zod";
import prisma from "@/lib/prisma";
import crypto from "crypto";

// Request OTP schema
const requestOTPSchema = z.object({
  email: z.string().email("Invalid email format"),
});

// Generate 6-digit OTP
function generateOTP() {
  return crypto.randomInt(100000, 999999).toString();
}

async function handlePOST(request) {
  try {
    const body = await request.json();
    const parsedBody = requestOTPSchema.safeParse(body);
    
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedBody.error.errors },
        { status: 400 }
      );
    }
    
    const { email } = parsedBody.data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
        email: true,
      },
    });
    
    // For security, don't reveal if email exists or not
    // Always return success message
    if (!user) {
      return NextResponse.json(
        { 
          message: "If an account exists with this email, an OTP has been sent" 
        },
        { status: 200 }
      );
    }

    // Generate OTP
    const otp = generateOTP();
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Delete any existing OTPs for this user
    await prisma.forgotPassword.deleteMany({
      where: {
        userId: user.id,
        expiry: {
          gt: new Date(), // Only delete non-expired ones
        },
      },
    });

    // Create new OTP record
    await prisma.forgotPassword.create({
      data: {
        userId: user.id,
        otp,
        expiry,
      },
    });

    // TODO: Send OTP via email service (e.g., SendGrid, AWS SES, Resend)
    // For now, in development, you might want to log it (but remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV ONLY] OTP for ${email}: ${otp}`);
    }

    // Return success (don't reveal if email exists)
    return NextResponse.json(
      { 
        message: "If an account exists with this email, an OTP has been sent" 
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
