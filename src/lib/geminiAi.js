// gemini ai — study notes & lesson plan generation
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is required");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// BUG FIX 1: "gemini-pro" is deprecated — use "gemini-1.5-flash"
export const getGenerativeModel = () => {
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
};

// BUG FIX 2: Gemini SDK v1+ wraps the response inside result.response
// The old code checked result.text() first which throws — result.response.text() is correct
function extractText(result) {
  if (!result) return "";

  // Primary: Gemini SDK standard path
  if (typeof result.response?.text === "function") {
    try {
      return result.response.text();
    } catch (e) {
      console.warn("result.response.text() failed:", e);
    }
  }
  // Fallback: direct text() method
  if (typeof result.text === "function") {
    try {
      return result.text();
    } catch (e) {
      console.warn("result.text() failed:", e);
    }
  }
  // Fallback: candidates array
  if (Array.isArray(result.candidates)) {
    const text = result.candidates
      .map((c) => c.content?.parts?.map((p) => p.text || "").join("") || "")
      .join("\n");
    if (text) return text;
  }
  return String(result);
}

// Generate study notes
export const generateStudyNote = async (topic, studentClass, classLevel = "") => {
  try {
    const model = getGenerativeModel();

    const prompt = `You are an expert educational content creator. Create detailed, well-structured study notes.

Topic: "${topic}"
Student Class: "${studentClass}"
${classLevel ? `Difficulty Level: ${classLevel}` : ""}

Format the study notes in clean markdown with:
- A clear descriptive title
- Learning Objectives (3–5 bullet points)
- Key Concepts with definitions and explanations
- Examples and illustrations for each key concept
- Memory aids or mnemonics where helpful
- Summary of Key Takeaways

Make the language and complexity fully appropriate for the specified class level.`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1500 },
    });

    return extractText(result);
  } catch (err) {
    console.error("Error generating study note:", err);
    throw err;
  }
};

// Generate lesson plan
export const generateLessonPlan = async (topic, gradeLevel, options = {}) => {
  try {
    const model = getGenerativeModel();

    const duration = options.duration || 45;
    const objectives = options.objectives || "";

    const prompt = `You are an expert curriculum designer. Create a detailed, standards-aligned lesson plan.

Topic: "${topic}"
Grade Level: "${gradeLevel}"
Duration: ${duration} minutes
${objectives ? `Learning Objectives Focus: ${objectives}` : ""}

Structure the lesson plan in clean markdown with:
1. Lesson Overview (topic, grade level, duration)
2. Learning Objectives (3–5 measurable objectives)
3. Materials Needed
4. Lesson Outline with Timing:
   - Introduction / Hook
   - Direct Instruction
   - Guided Practice
   - Independent Practice
   - Closure / Summary
5. Assessment Strategies
6. Differentiation Suggestions
7. Extension Activities (if time permits)

Make all activities age-appropriate, engaging, and practical.`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1800 },
    });

    return extractText(result);
  } catch (err) {
    console.error("Error generating lesson plan:", err);
    throw err;
  }
};