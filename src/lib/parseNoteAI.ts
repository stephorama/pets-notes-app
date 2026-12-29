import { GoogleGenAI, Type } from "@google/genai";
import {
  NOTE_CATEGORIES,
  ParsedNotesResponse,
  ParsedNotesResponseSchema,
} from "@/types/note";

const MODEL_NAME = "gemini-3.5-flash-lite";

interface ParseNoteAIInput {
  sentence: string;
  referenceDate: string;
}

/**
 * Extracts one or more structured pet health notes from a natural-language
 * sentence using Gemini structured JSON output and Zod validation.
 */
export async function parseNotesWithAI({
  sentence,
  referenceDate,
}: ParseNoteAIInput): Promise<ParsedNotesResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Reference date (today): ${referenceDate}\nNote: ${sentence}`,
    config: {
      systemInstruction: [
        "You extract structured pet health log entries from short natural-language notes.",
        "If a note mentions multiple pets or distinct health events, split them into separate items in `notes`.",
        "Resolve relative dates like 'today', 'yesterday', or 'this morning' into YYYY-MM-DD using the provided reference date.",
        "If no pet name is stated, use 'Unknown Pet'.",
        "Write a concise, capitalized summary for each event without repeating the date.",
      ].join(" "),
      responseMimeType: "application/json",
      maxOutputTokens: 512,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          notes: {
            type: Type.ARRAY,
            description: "One or more structured pet health notes extracted from the input.",
            items: {
              type: Type.OBJECT,
              properties: {
                petName: {
                  type: Type.STRING,
                  description: "Pet's name, or 'Unknown Pet' if unspecified.",
                },
                date: {
                  type: Type.STRING,
                  description: "Event date in YYYY-MM-DD format.",
                },
                category: {
                  type: Type.STRING,
                  enum: [...NOTE_CATEGORIES],
                  description: "Best-matching health note category.",
                },
                summary: {
                  type: Type.STRING,
                  description: "Concise capitalized summary of the health event.",
                },
              },
              required: ["petName", "date", "category", "summary"],
            },
          },
        },
        required: ["notes"],
      },
    },
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty response.");
  }

  const rawJson: unknown = JSON.parse(response.text);
  return ParsedNotesResponseSchema.parse(rawJson);
}
