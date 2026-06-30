import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini Client with standard User-Agent header for AI Studio built apps
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not defined.");
}

// Ensure Gemini is initialized or throw helpful error on request
function getAiClient(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is missing. Please set it in Settings > Secrets.");
    }
    ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// Helper to generate content with automatic fallback to gemini-1.5-flash on high demand / temporary 503 errors
async function generateContentWithFallback(client: GoogleGenAI, params: {
  model: string,
  contents: any,
  config?: any
}) {
  try {
    return await client.models.generateContent(params);
  } catch (error: any) {
    const errMsg = String(error?.message || error || "");
    let errorStringified = "";
    try {
      errorStringified = JSON.stringify(error);
    } catch {
      // ignore
    }
    const fullErrorText = `${errMsg} ${errorStringified} ${error?.status || ""} ${error?.code || ""}`;
    console.error("Gemini API error details:", fullErrorText);

    const isHighDemand = /demand|unavailable|503|limit|overloaded|busy/i.test(fullErrorText);

    if (params.model === "gemini-2.5-flash" && isHighDemand) {
      console.warn(`Model gemini-2.5-flash failed due to high demand. Retrying with gemini-1.5-flash fallback...`);
      try {
        return await client.models.generateContent({
          ...params,
          model: "gemini-1.5-flash"
        });
      } catch (fallbackError: any) {
        console.error("Fallback to gemini-1.5-flash failed as well:", fallbackError);
        throw fallbackError;
      }
    }
    throw error;
  }
}

// API: Quick Generate Endpoint
app.post("/api/quick-generate", async (req, res) => {
  try {
    const { promptText, systemInstruction, userInputs, attachment } = req.body;
    const client = getAiClient();

    // Assemble final user prompt
    let formattedPrompt = promptText;
    if (userInputs) {
      for (const [key, value] of Object.entries(userInputs)) {
        formattedPrompt = formattedPrompt.replace(new RegExp(`\\[${key}\\]`, 'g'), value as string);
      }
    }

    const parts: any[] = [{ text: formattedPrompt }];

    if (attachment && attachment.data) {
      let mime = attachment.type || "image/png";
      let base64Data = attachment.data;
      if (base64Data.startsWith("data:")) {
        const matches = base64Data.match(/^data:([^;]+);base64,(.*)$/);
        if (matches && matches.length === 3) {
          mime = matches[1];
          base64Data = matches[2];
        }
      }
      parts.push({
        inlineData: {
          mimeType: mime,
          data: base64Data
        }
      });
    }

    const response = await generateContentWithFallback(client, {
      model: "gemini-2.5-flash",
      contents: parts,
      config: {
        systemInstruction: systemInstruction || "أنت خبير ومستشار ذكي محترف في التسويق والمبيعات وتصميم الجرافيك وكتابة المحتوى. تقدم إجابات باللغة العربية الفصحى مالم يُطلب منك غير ذلك، بأسلوب عملي، علمي، منظم، ومقنع جداً خالي من الحشو.",
        temperature: 0.7,
      }
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error("Error in /api/quick-generate:", error);
    res.status(500).json({ success: false, error: error.message || "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي." });
  }
});

// API: Diagnostic / Interactive Consultation Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemInstruction } = req.body;
    const client = getAiClient();

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ success: false, error: "Messages array is required." });
    }

    // Format messages into GoogleGenAI standard Content format
    // Contents structure: [{ role: 'user' | 'model', parts: [{ text: '...' }, { inlineData: ... }] }]
    const processedMessages = [...messages];
    if (processedMessages.length > 0 && processedMessages[0].role === "model") {
      processedMessages.unshift({
        role: "user",
        content: "مرحباً، أود البدء في الاستشارة لمشروعي والتحدث معك خطوة بخطوة."
      });
    }

    const contents = processedMessages.map((m: any) => {
      const parts: any[] = [{ text: m.content || "" }];
      
      if (m.attachment && m.attachment.data) {
        let mime = m.attachment.type || "image/png";
        let base64Data = m.attachment.data;
        if (base64Data.startsWith("data:")) {
          const matches = base64Data.match(/^data:([^;]+);base64,(.*)$/);
          if (matches && matches.length === 3) {
            mime = matches[1];
            base64Data = matches[2];
          }
        }
        parts.push({
          inlineData: {
            mimeType: mime,
            data: base64Data
          }
        });
      }
      
      return {
        role: m.role === "user" ? "user" : "model",
        parts: parts
      };
    });

    const response = await generateContentWithFallback(client, {
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction || "أنت مستشار تشخيصي ذكي. هدفك هو مساعدة المستخدم خطوة بخقوة. اسأله الأسئلة التشخيصية اللازمة أولاً وبشكل متتالي (سؤالاً بسؤال لتجنب تشتيته) حتى تجمع كافة تفاصيل مشروعه، ثم صمم له المخرج النهائي المطلوب باحترافية كاملة.",
        temperature: 0.7,
      }
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ success: false, error: error.message || "حدث خطأ أثناء معالجة الجلسة الاستشارية." });
  }
});

// API: Generate Image Endpoint (uses gemini-2.5-flash-image)
app.post("/api/generate-image", async (req, res) => {
  try {
    const { promptText, aspectRatio, image, mimeType } = req.body;
    const client = getAiClient();

    console.log("Generating image with prompt:", promptText);

    const parts: any[] = [];
    if (image) {
      let data = image;
      let mime = mimeType || "image/png";
      if (image.startsWith("data:")) {
        const matches = image.match(/^data:([^;]+);base64,(.*)$/);
        if (matches && matches.length === 3) {
          mime = matches[1];
          data = matches[2];
        }
      }
      parts.push({
        inlineData: {
          data: data,
          mimeType: mime
        }
      });
    }
    parts.push({ text: promptText });

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "1:1",
        },
      },
    });

    let base64Image = "";
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (base64Image) {
      res.json({ success: true, imageUrl: `data:image/png;base64,${base64Image}` });
    } else {
      // Check for textual refusal or safety notice
      let refusal = "";
      if (response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.text) {
            refusal = part.text;
          }
        }
      }
      res.status(400).json({ 
        success: false, 
        error: refusal || "لم يتمكن النموذج من توليد الصورة. قد يكون ذلك بسبب قيود السلامة أو نوع الحساب." 
      });
    }
  } catch (error: any) {
    console.error("Error in /api/generate-image:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "حدث خطأ أثناء توليد الصورة الشخصية." 
    });
  }
});

// Vite Server Configuration for Full-Stack
async function setupVite() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error("Failed to start server:", err);
});
