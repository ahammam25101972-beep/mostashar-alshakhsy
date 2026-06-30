import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function testChat() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.log("No key found!");
    return;
  }
  
  const ai = new GoogleGenAI({ apiKey: key });
  
  try {
    console.log("Testing chat contents starting with model...");
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: [
        { role: "model", parts: [{ text: "Hello! How can I help you today?" }] },
        { role: "user", parts: [{ text: "I want to make a website." }] }
      ]
    });
    console.log("Response text:", response.text);
  } catch (error: any) {
    console.error("Failed with model-first chat:", error.message || JSON.stringify(error));
  }
}

testChat();
