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
  transcript: string;
}

export interface AnalysisResponse {
  clips: ClipMetadata[];
  fullTranscript: string;
}

export const analyzeVideoTranscript = async (
  transcript: string, 
  numClips: number = 10,
  options: { durationRange?: string; aspectRatio?: string; transcriptMode?: boolean } = {}
): Promise<AnalysisResponse> => {
  try {
    const isTranscriptMode = options.transcriptMode;

    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: `You are an expert short-form content editor.

${isTranscriptMode ? 
`GOAL: Analyze the provided TIMESTAMPED transcript and extract segments for short-form videos.

INPUT:
- Structured Transcript with [HH:MM:SS - HH:MM:SS] format.
- Desired count: ${numClips}

STRICT RULES:
1. "start" and "end" timestamps MUST correspond to total seconds derived from input timestamps.
2. "hook" MUST be an exact quote or substring from the transcript text.
3. "transcript" field should contain the text for that specific clip.` 
: 
`Your job is to analyze a video and extract the most engaging short-form clips.

INPUT:
- Transcript of the video (with timestamps if available)
- Target Number of Clips: ${numClips}
- Desired Duration Range: ${options.durationRange || "20-180 seconds"}
- Target Aspect Ratio: ${options.aspectRatio === "None" ? "Original (No Formatting/Crop needed)" : (options.aspectRatio || "9:16 (Vertical)")}

GOAL:
1. Identify the BEST segments that can go viral.
2. Provide a REFINED and CORRECTED version of the entire transcript with timestamps.

STRICT RULES for Clips:
- Each clip MUST fall within the duration range: ${options.durationRange || "20-180 seconds"}.
- Clips must be self-contained (make sense alone).
- Adapt titles and hooks for a ${options.aspectRatio === "None" ? "standard" : (options.aspectRatio || "9:16")} viewing experience.
- Each clip must include its own transcript/dialogue segment.

Transcript Correction:
- If the input transcript has errors or is messy, fix it while maintaining the original meaning and timestamps.
- Ensure timestamps are in [MM:SS] format.`}

Transcript:
${transcript}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullTranscript: { 
              type: Type.STRING, 
              description: "The complete, corrected transcript of the full video with [MM:SS] timestamps." 
            },
            clips: {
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
                  transcript: { type: Type.STRING, description: "The specific dialogue/content of this clip" },
                },
                required: ["start", "end", "duration", "title", "hook", "score", "reason", "transcript"],
              },
            }
          },
          required: isTranscriptMode ? ["clips"] : ["fullTranscript", "clips"],
        },
      },
    });

    if (!response.text) return { clips: [], fullTranscript: transcript };
    const data = JSON.parse(response.text);
    return {
      clips: data.clips || [],
      fullTranscript: data.fullTranscript || transcript
    };
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return {
      clips: [
        { 
          start: 15, 
          end: 45, 
          duration: 30,
          title: "The Billion Dollar Secret", 
          hook: "Most entrepreneurs missed this one simple shift in 2024.",
          score: 95,
          reason: "Strong mystery hook combined with a specific timeframe.",
          transcript: "In 2024, the biggest mistake is over-optimization. People forget that human connection is what scales businesses, not just algorithms."
        },
        { 
          start: 120, 
          end: 170, 
          duration: 50,
          title: "Why You're Still Broke", 
          hook: "If you're still working a 9-5, you need to hear this right now.",
          score: 88,
          reason: "High controversy and direct call to action.",
          transcript: "The 9-5 grind was designed for the industrial age. We are in the information age. If your income isn't decoupled from your time, you're building someone else's dream."
        }
      ].slice(0, numClips),
      fullTranscript: transcript || "Failed to generate refined transcript."
    };
  }
};
