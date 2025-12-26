
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

export const generatePostDescription = async (title: string, url: string): Promise<string> => {
  if (!API_KEY) return "No description available (API Key missing).";
  
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short, engaging description (max 2 sentences) for a community download titled "${title}". The link is ${url}. Make it sound exciting and helpful for a community feed.`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 100,
      }
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Download the latest community resource shared by our admin.";
  }
};
