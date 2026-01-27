import { NextResponse } from "next/server";
import { withAuth, getAuthUser } from "@/lib/api-security";
import prisma from "@/lib/prisma";

async function handlePOST(request) {
  try {
    const { userId } = getAuthUser(request);
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.split(" ")[1];

    if (token) {
      // Delete session from database (optimized with where clause)
      await prisma.session.deleteMany({
        where: {
          token,
          userId,
        },
      });
    }

    return NextResponse.json({ message: "Logged out successfully" });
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

export const POST = withAuth(handlePOST);
