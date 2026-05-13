import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getAlphabetFunFact(letter: string, word: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a friendly, enthusiastic teacher for kids under 5. 
      Tell a 2-sentence fun fact or a very short silly story about the letter ${letter} and the word ${word}. 
      Use simple words and lots of emojis! Keep it very short.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Oops! My magic book is closed right now. Let's keep practicing!";
  }
}
