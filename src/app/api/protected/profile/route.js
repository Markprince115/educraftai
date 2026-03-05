import { NextResponse } from "next/server";
import { withAuth, getAuthUser } from "@/lib/api";
import prisma from "@/lib/prisma";

/**
 * GET /api/protected/profile
 * Fetch the authenticated user's complete profile
 */
async function handleGET(request) {
  const authUser = await getAuthUser(request);
  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { userId } = authUser;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      role: true,
      isEmailVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "User profile not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ profile: user });
}

export const GET = withAuth(handleGET);
