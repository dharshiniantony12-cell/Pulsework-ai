
import { Router } from "express";
import { GoogleGenAI } from "@google/genai";

const router = Router();

router.post("/ask", async (req, res) => {
    try {
        // Check request body
        if (!req.body || typeof req.body !== "object") {
            return res.status(400).json({
                success: false,
                message: "Request body is missing."
            });
        }

        const {
            customPrompt,
            title,
            owner,
            status,
            description
        } = req.body;

        // Validate custom prompt
        if (
            customPrompt !== undefined &&
            typeof customPrompt !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Custom prompt must be text."
            });
        }

        // Check API key
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey || !apiKey.trim()) {
            return res.status(500).json({
                success: false,
                message: "Gemini API key is missing. Check your backend .env file."
            });
        }

        // Check whether user provided any task details
        if (
            !String(title || "").trim() &&
            !String(owner || "").trim() &&
            !String(description || "").trim() &&
            !String(customPrompt || "").trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter task details or a custom prompt."
            });
        }

        // Initialize Gemini
        const gemini = new GoogleGenAI({
            apiKey: apiKey.trim()
        });

        // Prepare task information
        const defaultPrompt = `
You are an AI assistant helping users manage work tasks.

Task title: ${String(title || "Not provided").trim()}
Owner: ${String(owner || "Not provided").trim()}
Status: ${String(status || "todo").trim()}
Description: ${String(description || "None").trim()}

Instructions:
- Give a clear and practical response.
- Use only the information provided.
- Do not invent missing task details.
- If asked to create a task description, provide only the description.
`;

        const prompt = `
${defaultPrompt}

Custom request:
${String(customPrompt || "").trim()}
`;

        // Generate AI response
        const result = await gemini.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        const answer = result.text;

        // Check generated response
        if (!answer || !answer.trim()) {
            return res.status(502).json({
                success: false,
                message: "Gemini returned an empty response."
            });
        }

        console.log("Gemini response generated successfully");

        return res.status(200).json({
            success: true,
            answer: answer.trim()
        });

    } catch (error) {
        console.error("Gemini API Error:", error);

        const statusCode =
            Number(error.status) >= 400 &&
            Number(error.status) <= 599
                ? Number(error.status)
                : 500;

        return res.status(statusCode).json({
            success: false,
            message: "Unable to generate an AI response.",
            error: error.message || "Unknown Gemini API error"
        });
    }
});

export default router;
