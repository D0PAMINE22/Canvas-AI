import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const PORT = 3000;

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please add it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Helper to call generateContent with model fallbacks to survive outages or high demand (such as 503 errors)
async function generateContentWithFallback(
  ai: GoogleGenAI,
  preferredModel: string,
  contents: any,
  config?: any
) {
  const fallbacks = [preferredModel, "gemini-2.5-flash", "gemini-2.0-flash"];
  const uniqueModels = Array.from(new Set(fallbacks));

  let lastError: any = null;
  for (const model of uniqueModels) {
    try {
      console.log(`Attempting content generation with model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents,
        config,
      });
      return response;
    } catch (err: any) {
      console.warn(`Model ${model} failed, error details:`, err?.message || err);
      lastError = err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "20mb" }));

  // API Route: Generate high-quality wallpaper
  app.post("/api/generate-wallpaper", async (req, res) => {
    try {
      const { prompt, category, size = "1K", aspectRatio = "9:16", enhance = false } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "الرجاء إدخال وصف للخلفية (Prompt is required)" });
      }

      const ai = getGenAI();

      let finalPrompt = prompt;

      // Optional: Enhance prompt using gemini-3.5-flash with robust fallback
      if (enhance) {
        try {
          const enhanceSystemInstruction = `
            You are an elite AI image prompt engineer specializing in smartphone wallpapers (aspect ratio 9:16).
            Translate the user's prompt to English if it is in Arabic, and expand it into a detailed, descriptive, high-quality prompt for an image generator.
            Include artistic terms like lighting, depth of field, art style (e.g., minimalist, cyberpunk, 3D, macro, oil painting), color palette, and premium composition.
            The final output MUST ONLY be the enhanced prompt in English. No introductory or concluding text, no markdown backticks, just the raw prompt.
          `;
          const enhanceResponse = await generateContentWithFallback(
            ai,
            "gemini-3.5-flash",
            `User wallpaper description: "${prompt}" in style category: "${category || "any"}". Generate a highly-detailed prompt.`,
            {
              systemInstruction: enhanceSystemInstruction,
              temperature: 0.7,
            }
          );
          if (enhanceResponse.text) {
            finalPrompt = enhanceResponse.text.trim();
          }
        } catch (enhanceErr) {
          console.error("Error enhancing prompt, using original:", enhanceErr);
        }
      } else {
        // If not enhanced but in Arabic, we should at least translate it or ensure it's expressive
        try {
          const translateResponse = await generateContentWithFallback(
            ai,
            "gemini-3.5-flash",
            `Translate this text to English for an image generation prompt. Output ONLY the English translation: "${prompt}"`,
            {
              temperature: 0.1,
            }
          );
          if (translateResponse.text) {
            finalPrompt = translateResponse.text.trim();
            if (category) {
              finalPrompt = `${finalPrompt}, in ${category} style, gorgeous high resolution wallpaper, 8k resolution, smartphone layout`;
            }
          }
        } catch (transErr) {
          console.error("Translation error, using original:", transErr);
        }
      }

      console.log(`Generating image with model gemini-3-pro-image-preview. Prompt: "${finalPrompt}", Size: ${size}, Aspect Ratio: ${aspectRatio}`);

      // Generate the wallpaper using gemini-3-pro-image-preview as requested
      // Falls back dynamically to gemini-3-pro-image or gemini-2.5-flash-image if model name has different support
      let response;
      try {
        response = await ai.models.generateContent({
          model: "gemini-3-pro-image-preview",
          contents: {
            parts: [
              {
                text: finalPrompt,
              },
            ],
          },
          config: {
            imageConfig: {
              aspectRatio: aspectRatio, // "9:16" or "1:1" etc.
              imageSize: size, // "1K", "2K", "4K"
            },
          },
        });
      } catch (primaryModelErr: any) {
        console.warn("Attempting gemini-3-pro-image fallback due to:", primaryModelErr?.message || primaryModelErr);
        // Fallback to gemini-3-pro-image
        try {
          response = await ai.models.generateContent({
            model: "gemini-3-pro-image",
            contents: {
              parts: [
                {
                  text: finalPrompt,
                },
              ],
            },
            config: {
              imageConfig: {
                aspectRatio: aspectRatio,
                imageSize: size,
              },
            },
          });
        } catch (secondaryModelErr: any) {
          console.warn("Attempting gemini-3.1-flash-image fallback due to:", secondaryModelErr?.message || secondaryModelErr);
          // Fallback to gemini-3.1-flash-image which is very robust
          response = await ai.models.generateContent({
            model: "gemini-3.1-flash-image",
            contents: {
              parts: [
                {
                  text: finalPrompt,
                },
              ],
            },
            config: {
              imageConfig: {
                aspectRatio: aspectRatio,
                imageSize: size,
              },
            },
          });
        }
      }

      let base64Image = null;
      let returnedText = "";

      if (response && response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = part.inlineData.data;
          } else if (part.text) {
            returnedText += part.text + " ";
          }
        }
      }

      if (!base64Image) {
        return res.status(500).json({
          error: "لم يتم العثور على بيانات الصورة في استجابة الذكاء الاصطناعي. الرجاء المحاولة مرة أخرى بوصف مختلف.",
          details: returnedText || "No image data returned from model.",
          enhancedPrompt: finalPrompt,
        });
      }

      const imageUrl = `data:image/png;base64,${base64Image}`;

      return res.json({
        imageUrl,
        enhancedPrompt: finalPrompt,
        originalPrompt: prompt,
        category,
        size,
        aspectRatio,
      });

    } catch (error: any) {
      console.error("Generation error:", error);
      return res.status(500).json({
        error: "فشل إنشاء الصورة. يرجى التأكد من تفعيل مفتاح الـ API الخاص بـ Gemini ودعمه لإنشاء الصور.",
        details: error?.message || String(error),
      });
    }
  });

  // API Route: Multi-turn Chat for design advisor / prompts expert
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, selectedModel = "gemini-3.5-flash", systemRole } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "صيغة الرسائل غير صالحة" });
      }

      const ai = getGenAI();

      // Ensure we use a valid model according to system rules
      // gemini-3.5-flash (general), gemini-3.1-pro-preview (complex), gemini-3.1-flash-lite (fast)
      let modelToUse = "gemini-3.5-flash";
      if (selectedModel === "gemini-3.1-pro-preview" || selectedModel === "gemini-3.1-pro") {
        modelToUse = "gemini-3.1-pro-preview";
      } else if (selectedModel === "gemini-3.1-flash-lite" || selectedModel === "gemini-lite") {
        modelToUse = "gemini-3.1-flash-lite";
      }

      // Format messages into the structure required by @google/genai:
      // content role: 'user' | 'model' with parts: [{ text: string }]
      const formattedContents = messages.map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

      const defaultSystemRole = `
        أنت "مصمم خلفيات ذكي ومساعد إبداعي" متخصص في الهواتف الذكية.
        مهمتك هي مساعدة المستخدمين في تصميم خلفيات مذهلة، اقتراح أفكار فنية مبتكرة، وتقديم محثات (prompts) باللغة الإنجليزية تمكنهم من توليد خلفيات خارقة الجمال.
        تحدث مع المستخدم باللغة العربية بأسلوب راقٍ، مشجع، واحترافي.
        عند اقتراح خلفية، اكتب وصفاً ملهماً ثم قدم لهم "المحث الجاهز" باللغة الإنجليزية في قالب واضح (code block) ليسهل عليهم نسخه واستخدامه في المولد.
      `;

      const response = await generateContentWithFallback(
        ai,
        modelToUse,
        formattedContents,
        {
          systemInstruction: systemRole || defaultSystemRole,
          temperature: 0.7,
        }
      );

      return res.json({
        content: response.text || "عذراً، لم أستطع توليد رد في الوقت الحالي.",
        modelUsed: modelToUse,
      });

    } catch (error: any) {
      console.error("Chat error:", error);
      return res.status(500).json({
        error: "حدث خطأ أثناء التواصل مع المساعد الذكي.",
        details: error?.message || String(error),
      });
    }
  });

  // API Route: Enhance prompt alone
  app.post("/api/enhance-prompt", async (req, res) => {
    try {
      const { prompt, category } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "الرجاء كتابة وصف قصير" });
      }

      const ai = getGenAI();
      const systemInstruction = `
        You are an elite AI image prompt engineer.
        Translate the user's idea into an English prompt for high-quality vertical phone wallpapers.
        Make it descriptive, specify artistic style, dynamic lighting, high-contrast, premium 4k detail, and perfect wallpaper composition.
        Keep the output raw, direct, under 70 words, with NO quotes or intro/outro.
      `;

      const response = await generateContentWithFallback(
        ai,
        "gemini-3.5-flash",
        `Create prompt for category: ${category || "General"}. Idea: "${prompt}"`,
        { systemInstruction }
      );

      return res.json({ enhanced: response.text?.trim() || prompt });
    } catch (error: any) {
      console.error("Prompt enhance error:", error);
      return res.status(500).json({ error: error.message });
    }
  });

  // Serve static UI or Vite development server
  if (process.env.NODE_ENV !== "production") {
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start fullstack server:", err);
});
