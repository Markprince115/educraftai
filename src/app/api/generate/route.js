import { NextResponse } from "next/server";
import {prisma} from '@/lib/prisma'
import {getUserAuth} from '@/lib/auth'
import {generateLessonPlan, generateStudyNote} from '@/lib/geminiAi'

export async function POST(request) {
    try{
        const authUser = await getUserAuth();
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {type, ...rest} = body;

        if(type === 'lessonPlan') {
            const {subject, gradeLevel, topics} = rest;
            const lessonPlan = await generateLessonPlan(subject, gradeLevel, topics);
            return NextResponse.json({ lessonPlan });
        }
        if(type === 'studyNote') {
            const {subject, gradeLevel, topic} = rest;
            const studyNote = await generateStudyNote(subject, gradeLevel, topic);
            return NextResponse.json({ studyNote });
        }
        return NextResponse.json({ error: "Invalid request type" }, { status: 400 });

        const {subject, gradeLevel, topics} = await request.json();
        const lessonPlan = await generateLessonPlan(subject, gradeLevel, topics);
        return NextResponse.json({ lessonPlan });

        const generation =  await prisma.contentGeneration.create({
            data: {
                userId: authUser.id,
                type: 'lessonPlan',
                subject,
                gradeLevel,
                topics: topics.join(','),
                generatedContent: lessonPlan,
            }
        });
        return NextResponse.json({ generation });
    } catch (error) {
        console.error("Error generating content:", error);
        return NextResponse.json({ error: "Failed to generate content" }, { status: 500 });
    }
}
