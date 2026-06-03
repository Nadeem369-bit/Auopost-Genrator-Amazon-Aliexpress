import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// API routes FIRST
app.post("/api/generate", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is not configured. Please add it via the Secrets panel in AI Studio.",
      });
    }

    const { topic, affiliateLink, adsterraLink, niche, targetAudience, extraPrompt, tone } = req.body;

    // Helper to format fallback fields
    const getValOrMissing = (val: string, name: string) => {
      return val && val.trim() !== "" ? val.trim() : `[MISSING ${name}]`;
    };

    const cleanTopic = getValOrMissing(topic, "TOPIC");
    const cleanAffiliate = getValOrMissing(affiliateLink, "AFFILIATE_LINK");
    const cleanAdsterra = getValOrMissing(adsterraLink, "ADSTERRA_LINK");
    const cleanNiche = getValOrMissing(niche, "NICHE");
    const cleanAudience = getValOrMissing(targetAudience, "TARGET_AUDIENCE");
    const cleanTone = tone || "warm and conversational style";

    const prompt = `You are an expert affiliate marketer, SEO professional, and master copywriter.
Generate a complete, ready-to-publish blog post package based on these parameters.

PARAMETERS:
- TOPIC: ${cleanTopic}
- AFFILIATE_LINK: ${cleanAffiliate}
- ADSTERRA_LINK: ${cleanAdsterra}
- NICHE: ${cleanNiche}
- TARGET_AUDIENCE: ${cleanAudience}
- TONE: ${cleanTone}
${extraPrompt ? `- ADDITIONAL WRITER INSTRUCTIONS: ${extraPrompt}` : ""}

Ensure you follow these rules strictly:
1. TITLES: Write 3 search-optimized titles under 65 characters. Include a power word (like "Best", "Ultimate", "Proven", "Secret", "Fast") and match search intent. Put the index of the strongest choice in strongestTitleIndex.
2. META DESCRIPTION: Write exactly 1 meta description of 150-160 characters, with natural keyword integration, ending with a soft call-to-action.
3. BLOG POST BODY:
   - Word count: 900 to 1200 words. Keep it long and extremely comprehensive.
   - Warm, conversational, human voice (write like a knowledgeable friend, not an AI report).
   - Use short paragraphs (2-3 sentences max) and vary your sentence length.
   - Include natural transitions (e.g., "Here's the thing...", "You might be wondering...", "Let me explain.").
   - Add 1 relatable real-life example or mini-story in the introduction.
   - Structure: Intro, then Problem, then Solution, then Steps/Tips, then Conclusion.
   - Affiliate link: Embed it naturally as clickable anchor text like "this tool helped me" or "what I personally use" representing the affiliate URL "${cleanAffiliate}". Do not make it sound like a sales pitch.
   - Adsterra link: Place it as a clean inline text link with anchor text like "grab the deal here" or "check this out" representing the Adsterra direct link URL "${cleanAdsterra}" in the middle section of the post.
   - Strict absolute ban on robotic AI cliché phrases like "In conclusion", "It is important to note", "Leverage", "Delve into", "It goes without saying".
   - Strictly limit to at most 1 bulleted/numbered list in the entire article. Rely on short paragraphs and header tags instead.
4. SUMMARY: Exact paragraph, anchor text used, and the full context sentence for the affiliate link placement.
5. IMAGE PROMPT: Create a highly detailed image prompt following the specific schema template.
6. SEO CHECKLIST: Return boolean flags verifying the checklist.

Generate a JSON object conforming exactly to the response schema.`;

    const systemInstruction = `You are a professional blogging and affiliate marketing co-pilot.
You must adhere 100% to the requested constraints, especially around human text styling of the blog post.
Never use words like "Delve", "Leverage", "In conclusion". Create a masterfully crafted, warm and natural article.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "titles",
            "strongestTitleIndex",
            "metaDescription",
            "blogPostBody",
            "affiliatePlacementSummary",
            "imagePrompt",
            "seoChecklist"
          ],
          properties: {
            titles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Three SEO-optimized title options, under 65 characters each, featuring power words."
            },
            strongestTitleIndex: {
              type: Type.INTEGER,
              description: "Index (0, 1, or 2) of the strongest title choice."
            },
            metaDescription: {
              type: Type.STRING,
              description: "A meta description of exactly 150-160 characters."
            },
            blogPostBody: {
              type: Type.STRING,
              description: "The complete 900-1200 word markdown blog post. Fully humanized, conversational, with proper headings, with affiliate and adsterra links naturally embedded."
            },
            affiliatePlacementSummary: {
              type: Type.OBJECT,
              required: ["paragraphNumber", "anchorText", "contextSentence"],
              properties: {
                paragraphNumber: { type: Type.INTEGER },
                anchorText: { type: Type.STRING },
                contextSentence: { type: Type.STRING }
              }
            },
            imagePrompt: {
              type: Type.OBJECT,
              required: ["style", "subject", "mood", "colors", "composition", "lighting", "resolutionHint", "negative"],
              properties: {
                style: { type: Type.STRING },
                subject: { type: Type.STRING },
                mood: { type: Type.STRING },
                colors: { type: Type.ARRAY, items: { type: Type.STRING } },
                composition: { type: Type.STRING },
                lighting: { type: Type.STRING },
                resolutionHint: { type: Type.STRING },
                negative: { type: Type.STRING }
              }
            },
            seoChecklist: {
              type: Type.OBJECT,
              required: [
                "keywordInTitle",
                "keywordInFirst100Words",
                "metaDescriptionWithin160Chars",
                "affiliateLinkPlacedNaturally",
                "adsterraLinkPlacedMidPost",
                "noAiSoundingPhrases",
                "readingLevelConversational",
                "imagePromptReady"
              ],
              properties: {
                keywordInTitle: { type: Type.BOOLEAN },
                keywordInFirst100Words: { type: Type.BOOLEAN },
                metaDescriptionWithin160Chars: { type: Type.BOOLEAN },
                affiliateLinkPlacedNaturally: { type: Type.BOOLEAN },
                adsterraLinkPlacedMidPost: { type: Type.BOOLEAN },
                noAiSoundingPhrases: { type: Type.BOOLEAN },
                readingLevelConversational: { type: Type.BOOLEAN },
                imagePromptReady: { type: Type.BOOLEAN }
              }
            }
          }
        }
      }
    });

    const outputText = response.text;
    if (!outputText) {
      throw new Error("Empty response from AI model.");
    }
    const parsedData = JSON.parse(outputText.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Generation error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during blog package generation." });
  }
});

app.post("/api/generate-image", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is not configured. Please add it via the Secrets panel in AI Studio.",
      });
    }

    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt value." });
    }

    const response = await ai.models.generateImages({
      model: "imagen-3.0-generate-002",
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/jpeg",
        aspectRatio: "1:1",
      },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      throw new Error("No image was returned from Gemini generateImages API.");
    }

    const base64Bytes = response.generatedImages[0].image.imageBytes;
    return res.json({ base64Bytes });
  } catch (error: any) {
    console.error("Image generation error:", error);
    return res.status(500).json({ error: error.message || "An error occurred during thumbnail image generation." });
  }
});

// Vite/Static Serving
const isProduction = process.env.NODE_ENV === "production";

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server", err);
});
