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
    let prompt = "";

    if (mode === 'notes') {
        prompt = `You are an expert educator creating a comprehensive lesson note on "${topic}" for ${studentClass} students. Generate a detailed, well-structured lesson note with the following specifications:
        **Please provide the following sections in detail:**
        1. **LESSON OBJECTIVES**
        - List 3-5 specific, measurable learning objectives using action verbs (understand, analyze, demonstrate, create, etc.)
        - Each objective should be clear and achievable within the lesson timeframe
        2. **LESSON CONTENT (Main Note)**
        - Provide comprehensive, detailed content covering the topic
        - Include clear definitions of key terms
        - Break down into logical subtopics with thorough explanations
        - Use examples, analogies, or real-world applications where appropriate
        - Ensure content is age-appropriate for ${studentClass}
        3. **KEY POINTS**
        - Summarize 5-7 essential takeaways students should remember
        - Make these concise but informative
        4. **LESSON PLAN STRUCTURE**
        - Introduction/Hook (5-7 minutes): Engaging starter activity
        - Main Teaching (20-25 minutes): Step-by-step instructional activities
        - Guided Practice (10 minutes): Activities for student application
        - Conclusion (5 minutes): Summary and closure
        5. **EVALUATION/ASSESSMENT**
        - Formative assessment methods during the lesson
        - 5-8 assessment questions (mix of difficulty levels)
        - Suggested homework or follow-up activities
        - Success criteria for measuring learning outcomes
        Format the response with clear headers and structured content that a teacher can directly use in the classroom.`;
    }
    const result = await model.generateContent(prompt);
    return result.response.text();
};