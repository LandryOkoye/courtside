import { GoogleGenAI, Type } from "@google/genai";
import { Prediction, Game } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function predictMatch(game: Game): Promise<Prediction> {
  const prompt = `Analyze the upcoming NBA match between the ${game.awayTeam.teamCity} ${game.awayTeam.teamName} (${game.awayTeam.wins}-${game.awayTeam.losses}) and the ${game.homeTeam.teamCity} ${game.homeTeam.teamName} (${game.homeTeam.wins}-${game.homeTeam.losses}) on ${game.gameTimeUTC}.
  
  Predict the most likely market outcome (Moneyline, Spread, or Over/Under).
  Provide a probability for this prediction (0.0 to 1.0).
  Include a brief analysis and 3 key factors (e.g., current form, injury reports, head-to-head).
  
  Use your built-in Google Search tool to find the most recent injury reports and team news for this specific matchup to make a highly accurate prediction.`;

  try {
    const response = await (ai.models as any).generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      tools: [{ googleSearch: {} }],
      toolConfig: { includeServerSideToolInvocations: true },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            market: { type: Type.STRING },
            prediction: { type: Type.STRING },
            probability: { type: Type.NUMBER },
            analysis: { type: Type.STRING },
            keyFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["market", "prediction", "probability", "analysis", "keyFactors"]
        }
      }
    });

    if (!response.text) throw new Error("Empty response from AI");
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Prediction error:", error);
    return {
      market: "Moneyline",
      prediction: "Analysis Unavailable",
      probability: 0,
      analysis: "Unable to generate prediction at this time.",
      keyFactors: ["API Error", "Service Down"]
    };
  }
}
