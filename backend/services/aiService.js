import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from 'openai';
import dotenv from "dotenv";

dotenv.config();

// Log environment variables for debugging
console.log('GEMINI_API_KEY present:', !!process.env.GEMINI_API_KEY);
console.log('GEMINI_API_KEY starts with:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 10) + '...' : 'Not set');

let genAI;
let openai;
let useOpenAIFallback = false;

// Initialize Gemini AI with better error handling
const initializeGemini = () => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.warn('GEMINI_API_KEY not found in environment variables');
      return false;
    }
    
    // Basic validation of the API key format
    if (!process.env.GEMINI_API_KEY.startsWith('AIza')) {
      console.error('Invalid GEMINI_API_KEY format');
      return false;
    }
    
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Test the API key with a simple request
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    // We'll test the connection in the actual request to avoid extra API calls
    
    console.log('Gemini AI client initialized successfully');
    return true;
  } catch (error) {
    console.error('Failed to initialize Gemini AI client:', error.message);
    return false;
  }
};

// Try to initialize Gemini first
const geminiInitialized = initializeGemini();

// Initialize OpenAI if Gemini initialization failed or not available
if (!geminiInitialized) {
  useOpenAIFallback = true;
  if (process.env.OPENAI_API_KEY) {
    try {
      openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
      console.log('OpenAI client initialized as fallback');
    } catch (error) {
      console.error('Failed to initialize OpenAI client:', error.message);
    }
  } else {
    console.warn('OPENAI_API_KEY not found, no AI fallback available');
  }
}

if (!geminiInitialized && !openai) {
  console.error('No AI service available. Please check your API keys.');
}

// AI Service for Resume Enhancement
export const enhanceResumeContent = async (input, context) => {
  try {
    
    // Try Gemini first if available
    if (genAI && !useOpenAIFallback) {
      try {
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.5-flash-preview-09-2025",
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2000,
          },
        });
        
        const result = await generateWithGemini(model, input, context);
        return { success: true, enhanced: result, source: 'gemini' };
      } catch (error) {
        console.error('Gemini API error, falling back to OpenAI if available:', error.message);
        useOpenAIFallback = true;
      }
    }
    
    // Fallback to OpenAI if Gemini fails or not available
    if (openai) {
      try {
        const result = await generateWithOpenAI(input, context);
        return { success: true, enhanced: result, source: 'openai' };
      } catch (error) {
        console.error('OpenAI API error:', error.message);
        throw new Error(`AI service error: ${error.message}`);
      }
    }
    
    throw new Error('No AI service available. Please check your API keys.');

    let prompt = "";

    switch (context.type) {
      case "experience":
        prompt = `You are an expert resume writer. Expand this brief work experience description into 2-4 professional, ATS-friendly bullet points. Use strong action verbs and quantify achievements when possible.

Input: "${input}"
Job Title: ${context.jobTitle || ""}
Company: ${context.company || ""}

Rules:
- Start each bullet with a strong action verb (Developed, Implemented, Managed, Led, etc.)
- Be specific and professional
- Focus on achievements and impact
- Keep it concise (1-2 lines per bullet)
- Make it ATS-friendly (no special characters)
- Return ONLY the bullet points, one per line, starting with •`;
        break;

      case "project":
        prompt = `You are an expert resume writer. Expand this brief project description into 2-4 professional, ATS-friendly bullet points highlighting technical skills and achievements.

Input: "${input}"
Project Name: ${context.projectName || ""}

Rules:
- Start each bullet with a strong action verb
- Highlight technical skills and technologies used
- Focus on what was built and the impact
- Keep it concise and professional
- Make it ATS-friendly
- Return ONLY the bullet points, one per line, starting with •`;
        break;

      case "summary":
        prompt = `You are an expert resume writer. Create a professional, ATS-friendly summary (2-3 sentences) based on this input.

Input: "${input}"
Job Role: ${context.role || ""}

Rules:
- Professional and concise
- Highlight key skills and experience
- Focus on value proposition
- ATS-friendly language
- Return ONLY the summary text, no bullet points`;
        break;

      case "skills":
        prompt = `You are an expert resume writer. Expand this skill keyword into a comprehensive list of related technical skills.

Input: "${input}"

Rules:
- Return related skills, frameworks, and tools
- Separate with commas
- Keep it relevant and professional
- Return ONLY the skills list`;
        break;

      default:
        prompt = `Expand this resume content professionally: "${input}"`;
    }

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return text.trim();
  } catch (error) {
    console.error("AI Enhancement Error:", error);
    throw error; // Let the caller handle the error
  }
};

// Helper function to generate with Gemini
async function generateWithGemini(model, input, context) {
  try {
    console.log('Generating with Gemini...');
    const prompt = buildPrompt(input, context);
    console.log('Sending prompt to Gemini:', prompt.substring(0, 100) + '...');
    
    const result = await model.generateContent(prompt);
    
    if (!result || !result.response) {
      console.error('Invalid response from Gemini API');
      throw new Error('Invalid response from AI service');
    }
    
    const response = await result.response;
    const text = response.text().trim();
    
    if (!text) {
      console.error('Empty response from Gemini API');
      throw new Error('Empty response from AI service');
    }
    
    console.log('Received response from Gemini');
    return text;
  } catch (error) {
    console.error('Error in generateWithGemini:', error);
    if (error.response) {
      console.error('Gemini API response error:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    }
    throw error;
  }
}

// Helper function to generate with OpenAI
async function generateWithOpenAI(input, context) {
  const prompt = buildPrompt(input, context);
  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      { role: "system", content: "You are a professional resume writer." },
      { role: "user", content: prompt }
    ],
    temperature: 0.7,
  });
  return completion.choices[0].message.content.trim();
}

// Build the appropriate prompt based on context
function buildPrompt(input, context) {
  switch (context.type) {
    case "experience":
      return `You are an expert resume writer. Expand this brief work experience description into 2-4 professional, ATS-friendly bullet points. Use strong action verbs and quantify achievements when possible.

Input: "${input}"
Job Title: ${context.jobTitle || ""}
Company: ${context.company || ""}

Rules:
- Start each bullet with a strong action verb (Developed, Implemented, Managed, Led, etc.)
- Be specific and professional
- Focus on achievements and impact
- Keep it concise (1-2 lines per bullet)
- Make it ATS-friendly (no special characters)
- Return ONLY the bullet points, one per line, starting with •`;

    case "project":
      return `You are an expert resume writer. Expand this brief project description into 2-4 professional, ATS-friendly bullet points highlighting technical skills and achievements.

Input: "${input}"
Project Name: ${context.projectName || ""}

Rules:
- Start each bullet with a strong action verb
- Highlight technical skills and technologies used
- Focus on what was built and the impact
- Keep it concise and professional
- Make it ATS-friendly
- Return ONLY the bullet points, one per line, starting with •`;

    case "summary":
      return `You are an expert resume writer. Create a professional summary (2-3 sentences) based on this input:

Input: "${input}"
Job Role: ${context.role || ""}

Rules:
- 2-3 sentences maximum
- Highlight key strengths and experience
- Professional and ATS-friendly
- Focus on value proposition
- Return ONLY the summary text`;

    case "skills":
      return `You are an expert resume writer. Expand this skill keyword into a comprehensive list of related technical skills.

Input: "${input}"

Rules:
- Return related skills, frameworks, and tools
- Separate with commas
- Keep it relevant and professional
- Return ONLY the skills list`;

    default:
      return `Expand this resume content professionally: "${input}"`;
  }
}

// Generate professional summary based on resume data
export const generateSummary = async (resumeData) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `You are an expert resume writer. Create a compelling professional summary (2-3 sentences) based on this resume information:

Name: ${resumeData.personalInfo?.fullName || ""}
Experience: ${JSON.stringify(resumeData.experience || [])}
Education: ${JSON.stringify(resumeData.education || [])}
Skills: ${resumeData.skills?.join(", ") || ""}

Rules:
- 2-3 sentences maximum
- Highlight key strengths and experience
- Professional and ATS-friendly
- Focus on value proposition
- Return ONLY the summary text`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      summary: text.trim(),
    };
  } catch (error) {
    console.error("Summary Generation Error:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ATS Optimization suggestions
export const getATSOptimizations = async (resumeData) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `You are an ATS (Applicant Tracking System) expert. Analyze this resume and provide specific optimization suggestions:

Resume Data: ${JSON.stringify(resumeData)}

Provide 3-5 specific, actionable suggestions to make this resume more ATS-friendly. Focus on:
- Keyword optimization
- Formatting improvements
- Content structure
- Action verbs
- Quantifiable achievements

Return as a JSON array of strings, each being one suggestion.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Try to parse JSON, fallback to text
    try {
      const suggestions = JSON.parse(text);
      return { success: true, suggestions };
    } catch {
      // If not JSON, split by newlines
      const suggestions = text
        .split("\n")
        .filter((s) => s.trim())
        .slice(0, 5);
      return { success: true, suggestions };
    }
  } catch (error) {
    console.error("ATS Optimization Error:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};
