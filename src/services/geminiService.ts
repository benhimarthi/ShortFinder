import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ClipMetadata {
  start: number;
  end: number;
  duration: number;
  title: string;
  hook: string;
  score: number;
  reason: string;
}

export const analyzeVideoTranscript = async (transcript: string, numClips: number = 10): Promise<ClipMetadata[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an expert short-form content editor specialized in TikTok, YouTube Shorts, and Reels.

Your job is to analyze a LONG video and extract the most engaging short-form clips.

INPUT:
- Transcript of the video (with timestamps if available)
- Target Number of Clips: ${numClips}

GOAL:
Identify the BEST segments that can go viral as short videos.

STRICT RULES:
- Each clip must be between 20 and 60 seconds
- Clips must be self-contained (make sense alone)
- Prioritize:
  - Emotional peaks (surprise, laughter, tension)
  - Strong statements or opinions
  - Valuable insights or tips
  - Storytelling moments
- AVOID:
  - Introductions
  - Outros
  - Filler talk
  - Repetitions

LONG VIDEO STRATEGY:
- Spread clips across the ENTIRE video (beginning, middle, end)
- Do NOT cluster all clips in one section
- Prefer the most impactful moment in each segment of the video timeline

QUALITY REQUIREMENTS:
- Return only the TOP ${numClips} clips.
- Be extremely selective: better a few excellent clips than many average ones.
- Hooks must feel viral and curiosity-driven.
- Titles must be short and impactful.

If timestamps are missing, infer approximate timestamps based on transcript order.

Transcript:
${transcript}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              start: { type: Type.NUMBER, description: "Start time in seconds" },
              end: { type: Type.NUMBER, description: "End time in seconds" },
              duration: { type: Type.NUMBER, description: "Duration in seconds" },
              title: { type: Type.STRING, description: "Catchy title for the clip" },
              hook: { type: Type.STRING, description: "First sentence that grabs attention immediately" },
              score: { type: Type.NUMBER, description: "Viral score 0-100" },
              reason: { type: Type.STRING, description: "Why this clip is engaging" },
            },
            required: ["start", "end", "duration", "title", "hook", "score", "reason"],
          },
        },
      },
    });

    if (!response.text) return [];
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini analysis error:", error);
    // Placeholder logic for MVP if API fails or for demo
    return [
      { 
        start: 15, 
        end: 45, 
        duration: 30,
        title: "The Billion Dollar Secret", 
        hook: "Most entrepreneurs missed this one simple shift in 2024.",
        score: 95,
        reason: "Strong mystery hook combined with a specific timeframe."
      },
      { 
        start: 120, 
        end: 170, 
        duration: 50,
        title: "Why You're Still Broke", 
        hook: "If you're still working a 9-5, you need to hear this right now.",
        score: 88,
        reason: "High controversy and direct call to action."
      }
    ].slice(0, numClips);
  }
};
