import { NextRequest, NextResponse } from "next/server";
import { parseNotesWithAI } from "@/lib/parseNoteAI";
import { parseNoteSentence } from "@/lib/parseNotePlaceholder";
import {
  ISO_DATE_REGEX,
  ParseNoteApiResponse,
  ParseNoteErrorResponse,
  ParseNoteRequest,
} from "@/types/note";

const MAX_SENTENCE_LENGTH = 1000;

function formatTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseIsoDateToLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Parses a natural-language pet health sentence into one or more structured
 * notes. Uses Gemini when GEMINI_API_KEY is set, or falls back to the local
 * placeholder parser when unset.
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<ParseNoteApiResponse | ParseNoteErrorResponse>> {
  let body: Partial<ParseNoteRequest>;

  try {
    body = (await request.json()) as Partial<ParseNoteRequest>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const sentence = typeof body.sentence === "string" ? body.sentence.trim() : "";
  if (!sentence) {
    return NextResponse.json(
      { error: "Please enter a sentence describing the pet health note." },
      { status: 400 }
    );
  }

  if (sentence.length > MAX_SENTENCE_LENGTH) {
    return NextResponse.json(
      {
        error: `Note is too long (${sentence.length} characters). Please keep it under ${MAX_SENTENCE_LENGTH} characters.`,
      },
      { status: 400 }
    );
  }

  const referenceDate =
    typeof body.referenceDate === "string" &&
    ISO_DATE_REGEX.test(body.referenceDate)
      ? body.referenceDate
      : formatTodayIsoDate();

  if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      const result = await parseNotesWithAI({ sentence, referenceDate });
      return NextResponse.json(
        { notes: result.notes, parser: "ai" },
        { status: 200 }
      );
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : "Unknown Gemini API error.";
      return NextResponse.json(
        {
          error: `Gemini parsing failed (${detail}). Verify GEMINI_API_KEY in .env.local.`,
        },
        { status: 502 }
      );
    }
  }

  const parsed = parseNoteSentence(
    sentence,
    parseIsoDateToLocalDate(referenceDate)
  );
  return NextResponse.json(
    { notes: [parsed], parser: "placeholder" },
    { status: 200 }
  );
}
