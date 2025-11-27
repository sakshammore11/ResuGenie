import express from "express";
import {
  enhanceResumeContent,
  generateSummary,
  getATSOptimizations,
} from "../services/aiService.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Enhance content (experience, project, summary, skills)
router.post("/enhance", authMiddleware, async (req, res) => {
  try {
    const { input, context } = req.body;

    if (!input || !context) {
      return res.status(400).json({
        success: false,
        message: "Input and context are required",
      });
    }

    const result = await enhanceResumeContent(input, context);

    return res.json(result);
  } catch (error) {
    console.error("Enhancement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to enhance content",
      error: error.message,
    });
  }
});

// ✅ Generate professional summary
router.post("/generate-summary", authMiddleware, async (req, res) => {
  try {
    const { resumeData } = req.body;

    if (!resumeData) {
      return res.status(400).json({
        success: false,
        message: "Resume data is required",
      });
    }

    const result = await generateSummary(resumeData);

    return res.json(result);
  } catch (error) {
    console.error("Summary generation error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate summary",
      error: error.message,
    });
  }
});

// ✅ Get ATS optimization suggestions
router.post("/ats-optimize", authMiddleware, async (req, res) => {
  try {
    const { resumeData } = req.body;

    if (!resumeData) {
      return res.status(400).json({
        success: false,
        message: "Resume data is required",
      });
    }

    const result = await getATSOptimizations(resumeData);

    return res.json(result);
  } catch (error) {
    console.error("ATS optimization error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get ATS optimizations",
      error: error.message,
    });
  }
});

export default router;
