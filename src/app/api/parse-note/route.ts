import { NextRequest, NextResponse } from "next/server";
import { parseNoteSentence } from "@/lib/parseNotePlaceholder";
import {
  ParseNoteErrorResponse,
  ParseNoteRequest,
  ParsedPetNote,
} from "@/types/note";

/**
 * Placeholder endpoint that parses a natural-language pet health sentence
 * into structured JSON: { petName, date, category, summary }.
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<ParsedPetNote | ParseNoteErrorResponse>> {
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

  const parsed = parseNoteSentence(sentence);
  return NextResponse.json(parsed, { status: 200 });
}
