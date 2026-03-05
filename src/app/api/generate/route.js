import { NextResponse } from "next/server";
import { prisma } from '@/lib/prisma'
import { getUserAuth } from '@/lib/auth'
import { generateLessonPlan, generateStudyNote } from '@/lib/geminiAi'

export async function POST(request) {
  try {
    const authUser = await getUserAuth(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { type } = body;

    if (type !== 'lessonPlan' && type !== 'studyNote') {
      return NextResponse.json({ error: "Invalid request type" }, { status: 400 });
    }

    let generatedContent = null;
    const dbData = {
      userId: authUser.id,
      type,
      subject: null,
      gradeLevel: null,
      topics: null,
    };

    if (type === 'lessonPlan') {
      // BUG FIX: Dashboard sends { subject, gradeLevel, options }
      // The old route destructured "topics" which was never sent — now correctly uses gradeLevel
      const { subject, gradeLevel, options } = body;
      if (!subject || !gradeLevel) {
        return NextResponse.json(
          { error: "Missing required fields: subject and gradeLevel are required for lesson plan" },
          { status: 400 }
        );
      }
      generatedContent = await generateLessonPlan(subject, gradeLevel, options || {});
      dbData.subject = subject;
      dbData.gradeLevel = gradeLevel;
      dbData.topics = null;

    } else {
      // studyNote
      // BUG FIX: Dashboard sends { topic, gradeLevel, classLevel }
      // gradeLevel is sent as top-level — correctly read here now
      const { subject, gradeLevel, topic, classLevel } = body;

      if (!topic && !subject) {
        return NextResponse.json({ error: "Missing topic for study note" }, { status: 400 });
      }
      if (!gradeLevel) {
        return NextResponse.json({ error: "Missing gradeLevel for study note" }, { status: 400 });
      }

      // Pass classLevel to gemini for difficulty-aware generation
      generatedContent = await generateStudyNote(topic || subject, gradeLevel, classLevel || "");
      dbData.subject = subject || topic || null;
      dbData.gradeLevel = gradeLevel;
      dbData.topics = topic ? String(topic) : null;
    }

    const generation = await prisma.contentGeneration.create({
      data: {
        userId: dbData.userId,
        type: dbData.type,
        subject: dbData.subject,
        gradeLevel: dbData.gradeLevel,
        topics: dbData.topics,
        generatedContent,
      },
    });

    return NextResponse.json({ generation });

  } catch (error) {
    console.error("Generate route error:", error.message || error);
    console.error("Stack:", error.stack);
    return NextResponse.json(
      { error: error.message || "Failed to generate content" },
      { status: 500 }
    );
  }
}