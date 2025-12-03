import { GoogleGenAI, Type } from "@google/genai";
import { PlaylistAnalysis, Song } from "../types";

const parseJsonCleanup = (text: string) => {
  try {
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Failed to parse JSON", e);
    return null;
  }
};

export const analyzePlaylist = async (songs: Song[]): Promise<PlaylistAnalysis | null> => {
  if (!process.env.API_KEY) {
    console.error("API Key not found");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const songList = songs.map(s => `"${s.title}" by ${s.artist}`).join(", ");
    const prompt = `Analyze this list of songs and generate a creative playlist title, a short poetic description (max 2 sentences), a mood keywords list, and a primary genre.
    
    Songs: ${songList}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            mood: { type: Type.STRING },
            suggestedGenre: { type: Type.STRING },
          }
        }
      }
    });

    return parseJsonCleanup(response.text);
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      title: "My Awesome Playlist",
      description: "A collection of great tracks selected just for you.",
      mood: "Eclectic",
      suggestedGenre: "Mixed",
    };
  }
};