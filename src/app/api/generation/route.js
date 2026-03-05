import { NextResponse } from "next/server";
import { getUserAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request) {
    try {
        const user = await getUserAuth();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const url = new URL(request.url);
        const type = url.searchParams.get("type");

        const generations = await prisma.contentGeneration.findMany({
            where: {
                userId: user.id,
                type: type || undefined,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(generations);
    } catch (error) {
        console.error("Error fetching generations:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
