import { NextResponse } from "next/server";
import { withAuth, getAuthUser } from "@/lib/api-security";
import prisma from "@/lib/prisma";

async function handlePOST(request) {
  const { userId } = getAuthUser(request);
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.split(" ")[1];

  if (token) {
    // Delete session from database
    await prisma.session.deleteMany({
      where: {
        token,
        userId,
      },
    });
  }

  return NextResponse.json({ message: "Logged out successfully" });
}

export const POST = withAuth(handlePOST);
