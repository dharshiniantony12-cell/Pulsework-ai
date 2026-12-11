
import { Router } from "express";
import { GoogleGenAI } from "@google/genai";

const router = Router();

router.post("/analysis", async (req, res) => {
    try {
        const prompt =
            typeof req.body?.prompt === "string"
                ? req.body.prompt.trim()
                : "";

        if (!prompt) {
            return res.status(400).json({
                error: "A non-empty prompt is required."
            });
        }

        if (prompt.length > 10000) {
            return res.status(400).json({
                error: "Prompt must be 10,000 characters or fewer."
            });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(503).json({
                error: "Gemini API key is missing."
            });
        }

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        if (!response.text) {
            return res.status(502).json({
                error: "AI returned an empty response."
            });
        }

        return res.status(200).json({
            success: true,
            analysis: response.text
        });

    } catch (error) {
        console.error("Gemini Error:", error.message);

        return res.status(500).json({
            error: "AI analysis failed."
        });
    }
});

export default router;
