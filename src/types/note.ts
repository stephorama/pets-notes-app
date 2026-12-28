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

export interface ParsedPetNote {
  petName: string;
  date: string;
  category: NoteCategory;
  summary: string;
}

export interface PetHealthNote extends ParsedPetNote {
  id: string;
  rawSentence: string;
  createdAt: string;
}

export interface ParseNoteRequest {
  sentence: string;
}

export interface ParseNoteErrorResponse {
  error: string;
}
