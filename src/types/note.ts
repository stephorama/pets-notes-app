import { z } from "zod";

export const NOTE_CATEGORIES = [
  "Medication",
  "Symptom",
  "Vet Visit",
  "Diet",
  "Behavior",
  "Wellness",
  "Other",
] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];

export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const ParsedPetNoteSchema = z.object({
  petName: z.string().trim().min(1, "Pet name is required."),
  date: z
    .string()
    .regex(ISO_DATE_REGEX, "Date must be in YYYY-MM-DD format."),
  category: z.enum(NOTE_CATEGORIES),
  summary: z.string().trim().min(1, "Summary is required."),
});

export const ParsedNotesResponseSchema = z.object({
  notes: z.array(ParsedPetNoteSchema).min(1),
});

export type ParsedPetNote = z.infer<typeof ParsedPetNoteSchema>;
export type ParsedNotesResponse = z.infer<typeof ParsedNotesResponseSchema>;

export interface PetHealthNote extends ParsedPetNote {
  id: string;
  rawSentence: string;
  createdAt: string;
}

export interface ParseNoteRequest {
  sentence: string;
  referenceDate?: string;
}

export interface ParseNoteApiResponse extends ParsedNotesResponse {
  parser: "ai" | "placeholder";
}

export interface ParseNoteErrorResponse {
  error: string;
}
