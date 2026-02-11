// gemini ai to create lesson plans and study note
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// gemini pro model
export const getGenerativeModel = () => {
    return genAI.getGenerativeModel({ model: "gemini-pro" });
};

//function to generate studynote
export const generateStudyNote = async (topic, studentClass) => {
    const model = getGenerativeModel();
    const systemPrompt = `You are an expert educational content creator specializing in creating clear, comprehensive study notes. Your notes should be:
        - Title: clear and descriptive of the topic
        - Well-organized with clear headings and subheadings
        - Written at the appropriate reading level for the student
        - Include key concepts, definitions, and examples
        - Examples and illustrations for clarity
        - Include memory aids or mnemonics where helpful
        - End with a brief summary of key takeaways.
        
        Format the output in clean markdown with proper headings, bullet points, and formatting. make the content appropriate for the specified class level.`;
        const userPrompt = `Create a detailed study note on the topic "${topic}" for a class of "${studentClass}". The study notes should include learning objectives, key concepts to be covered, suggested activities, examples, and brief assessment suggestions.`;

        const result =  await model.generateContent({
            temperature: 0.7,
            maxOutputTokens: 1000,
            system: systemPrompt,
            user: userPrompt,
        });

        return result.response.text();
};

// function to generate lesson plan
export const generateLessonPlan = async (topic, studentClass, options = {}) => {
    const model = getGenerativeModel();
    const systemPrompt = `You are an expert curriculum designer and educator. Create detailed, standards-aligned lesson plans that are:
        - Clearly structured with timing for each section
        - Include engaging activities and discussions
        - Have measurable learning objectives
        - Include assessment strategies
        - Provide differentiation suggestions for diverse learners
        - Include required materials and resources.
        
        format the output in clean markdown with proper headings, bullet points, and formatting. make the content appropriate for the specified class level.`;
    // Safely pull options with defaults
    const duration = options.duration || 45;
    const gradeLevel = options.gradeLevel || studentClass;
    const objectives = options.objectives || "";
    const userPrompt = `Create a detailed ${duration}-minute lesson plan on "${topic}" for ${gradeLevel} students.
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
    const result = await model.generateContent({
        temperature: 0.7,
        maxOutputTokens: 1500,
        system: systemPrompt,
        user: userPrompt,
    });
    return result.response.text();
};