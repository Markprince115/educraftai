import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { withAuth, getAuthUser } from "@/lib/api";

// GET: Fetch authenticated user profile
async function handleGET(request, context) {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { userId } = authUser;

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            id: true,
            username: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
}

// PUT: Update user profile (username only)
async function handlePUT(request, context) {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { userId } = authUser;
    const body = await request.json();
    const { username } = body;

    if (!username || username.trim().length < 3) {
        return NextResponse.json({ 
            error: "Username must be at least 3 characters long" 
        }, { status: 400 });
    }

    // Check if username is already taken by another user
    const existingUser = await prisma.user.findFirst({
        where: {
            username: username.trim(),
            NOT: {
                id: userId
            }
        }
    });

    if (existingUser) {
        return NextResponse.json({ 
            error: "Username is already taken" 
        }, { status: 409 });
    }

    const updatedUser = await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            username: username.trim(),
        },
        select: {
            id: true,
            username: true,
            email: true,
            role: true,
            updatedAt: true,
        },
    });

    return NextResponse.json({ 
        message: "Profile updated successfully",
        user: updatedUser 
    });
}

export const GET = withAuth(handleGET);
export const PUT = withAuth(handlePUT);