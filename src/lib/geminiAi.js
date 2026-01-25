// gemini ai to create lesson plans and study note
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// gemini pro model
export const getGenerativeModel = () => {
    return genAI.getGenerativeModel({ model: "gemini-pro" });
};

// function to generate lesson content
export const generateLessonContent = async (
    topic,
    studentClass,
    mode
) => {
    const model = getGenerativeModel();
    let systemPrompt = "";
    let userPrompt = "";

    if (mode === 'study Note') {
        systemPrompt = `You are an expert educational content creator specializing in creating clear, comprehensive study notes. Your notes should be:
        - Well-organized with clear headings and subheadings
        - Written at the appropriate reading level for the student
        - Include key concepts, definitions, and examples
        - Use bullet points and numbered lists for clarity
        - Include memory aids or mnemonics where helpful
        - End with a brief summary of key takeaways`

        userPrompt = `Create a detailed study note on the topic "${topic}" for a class of "${studentClass}". The lesson plan should include learning objectives, key concepts to be covered, suggested activities, and assessment methods.`;
    } else if (mode === 'lesson Plan') {
        systemPrompt = `You are an expert curriculum designer and educator. Create detailed, standards-aligned lesson plans that are:
        - Clearly structured with timing for each section
        - Include engaging activities and discussions
        - Have measurable learning objectives
        - Include assessment strategies
        - Provide differentiation suggestions for diverse learners
        - Include required materials and resources`

        userPrompt = `Create a detailed ${duration}-minute lesson plan on "${topic}" for ${gradeLevelDescriptions[gradeLevel] || gradeLevel} students.

        ${objectives ? `Learning objectives to focus on: ${objectives}` : ""}

        Please structure the lesson plan with:
        1. Lesson Overview (topic, grade level, duration)
        2. Learning Objectives (3-5 measurable objectives)
        3. Materials Needed
        4. Lesson Outline with Timing:
        - Introduction/Hook
        - Direct Instruction
        - Guided Practice
        - Independent Practice
        - Closure/Summary
        5. Assessment Strategies
        6. Differentiation Suggestions
        7. Extension Activities (if time permits)

        Make the activities age-appropriate and engaging.`;
    }
    const response = await model.generateMessage({
        temperature: 0.7,
        maxOutputTokens: 1000,
        system: systemPrompt,
        user: userPrompt,
    });
    return response.candidates[0].content;

};