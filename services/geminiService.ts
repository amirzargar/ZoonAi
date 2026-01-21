
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

// Vite requires environment variables to start with VITE_ to be exposed to the client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.API_KEY || '' });

export const getStylingAdvice = async (imageB64: string, prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: imageB64.split(',')[1], mimeType: 'image/jpeg' } },
          { text: `As a professional beauty consultant for ZoonAi in Srinagar, analyze this person's features and suggest a look based on this request: "${prompt}". Focus on Kashmiri aesthetics (Tilla work, traditional jewelry, natural mountain glow) and modern bridal trends. Keep it concise and encouraging.` }
        ]
      },
      config: {
        temperature: 0.7,
        topP: 0.9
      }
    });
    return response.text || "I couldn't generate advice right now. Please try again.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error connecting to ZoonAi Stylist. Please check your connection.";
  }
};

export const generateVisualTryOn = async (imageB64: string, targetLook: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: imageB64.split(',')[1], mimeType: 'image/jpeg' } },
          { text: `Modify this person's look to include ${targetLook}. Maintain facial identity but apply professional makeup and traditional Kashmiri bridal elements like a Dejhor or a Tilla embroidered Pheran. Return the modified image.` }
        ]
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Try-On Error:", error);
    return null;
  }
};

export const generatePreferenceSummary = async (answers: { makeup: string, hairstyle: string, colors: string }): Promise<string> => {
  try {
    const prompt = `A bride has provided the following style preferences for her Srinagar wedding:
    - Preferred Makeup: ${answers.makeup}
    - Ideal Hairstyle: ${answers.hairstyle}
    - Outfit Colors: ${answers.colors}
    
    As the ZoonAi Stylist, write a concise, elegant 2-sentence summary of this bride's aesthetic profile for her personal dashboard. Focus on the mood and visual style.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.5,
        maxOutputTokens: 100
      }
    });
    return response.text || "A unique blend of traditional elegance and modern style.";
  } catch (error) {
    console.error("Preference Summary Error:", error);
    return "A unique blend of traditional elegance and modern style.";
  }
};
