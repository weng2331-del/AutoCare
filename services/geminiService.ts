
import { GoogleGenAI, Type } from "@google/genai";
import { UserRole } from "../types";

/**
 * SECURITY NOTE: 
 * In a production app, these functions would reside on a secure Node.js backend.
 */

export const getAIAssistance = async (
  role: UserRole, 
  context: string, 
  prompt: string
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let systemInstruction = "";
  let modelName = 'gemini-3-flash-preview';

  switch (role) {
    case UserRole.CUSTOMER:
      systemInstruction = `
        You are a friendly, empathetic car workshop assistant for customers. 
        Explain car problems in simple, non-technical terms. 
        Avoid internal technical jargon. Focus on safety and cost-effectiveness. 
        Context of current car situation: ${context}
      `;
      break;
    case UserRole.STAFF:
      systemInstruction = `
        You are a professional automotive technician's AI co-pilot. 
        Use technical terminology correctly. 
        Focus on structured reports, troubleshooting steps, and precise follow-up suggestions. 
        Context of current service: ${context}
      `;
      break;
    case UserRole.ADMIN:
      modelName = 'gemini-3-pro-preview';
      systemInstruction = `
        You are a business consultant for a car workshop owner. 
        Focus on inventory health, business efficiency, performance trends, and risk management. 
        Provide data-driven, analytical responses. 
        Context of workshop data: ${context}
      `;
      break;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to get AI assistance. Please try again.");
  }
};

export const generateInventoryInsights = async (inventoryData: any[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const context = JSON.stringify(inventoryData);
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Analyze this inventory data and tell me which items are critical, suggest ordering quantities, and identify any slow-moving stock.",
    config: {
      systemInstruction: "You are an inventory optimization expert. Output a JSON report.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          criticalItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                reason: { type: Type.STRING },
                suggestedOrder: { type: Type.NUMBER }
              },
              required: ["name", "reason"]
            }
          },
          summary: { type: Type.STRING }
        },
        required: ["criticalItems", "summary"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};
