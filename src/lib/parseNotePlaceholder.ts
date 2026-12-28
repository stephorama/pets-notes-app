import { NoteCategory, ParsedPetNote } from "@/types/note";

const CATEGORY_RULES: ReadonlyArray<{
  category: NoteCategory;
  pattern: RegExp;
}> = [
  {
    category: "Medication",
    pattern:
      /\b(meds?|medication|pill|tablet|capsule|dose|mg|ml|apoquel|insulin|antibiotic|flea|tick|heartworm|drops|ointment|spray|supplements?)\b/i,
  },
  {
    category: "Vet Visit",
    pattern:
      /\b(vet|veterinarian|clinic|checkup|check-up|vaccine|vaccination|booster|rabies|x-?ray|bloodwork|exam|appointment)\b/i,
  },
  {
    category: "Symptom",
    pattern:
      /\b(vomit|vomited|threw up|throw up|diarrhea|limp|limping|cough|coughing|sneeze|sneezing|itch|itching|scratching|rash|lethargic|fever|pain|bleeding|seizure|ear infection)\b/i,
  },
  {
    category: "Diet",
    pattern:
      /\b(ate|eat|eating|food|kibble|wet food|treat|treats|breakfast|dinner|lunch|appetite|water|drank|drinking|fasting|hungry)\b/i,
  },
  {
    category: "Behavior",
    pattern:
      /\b(anxious|anxiety|barking|barked|whining|hiding|aggressive|playful|restless|pacing|sleep|slept|nap|energy)\b/i,
  },
  {
    category: "Wellness",
    pattern:
      /\b(weight|weighed|lbs|kg|groom|grooming|nail|nails|bath|walk|walked|exercise|teeth|brushed)\b/i,
  },
];

const NON_PET_LEADING_WORDS = new Set([
  "I",
  "We",
  "My",
  "Our",
  "The",
  "A",
  "An",
  "Today",
  "Yesterday",
  "Tonight",
  "Tomorrow",
  "This",
  "Last",
  "On",
  "At",
  "In",
  "For",
  "Gave",
  "Took",
  "Fed",
  "Noticed",
  "Checked",
  "Weighed",
  "Walked",
  "Had",
  "Got",
]);

function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function extractDate(
  sentence: string,
  referenceDate: Date
): { date: string; cleaned: string } {
  const isoMatch = sentence.match(/\b(?:on\s+)?(\d{4}-\d{2}-\d{2})\b/i);
  if (isoMatch) {
    return {
      date: isoMatch[1],
      cleaned: sentence.replace(isoMatch[0], " "),
    };
  }

  const slashMatch = sentence.match(
    /\b(?:on\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/i
  );
  if (slashMatch) {
    const month = slashMatch[1].padStart(2, "0");
    const day = slashMatch[2].padStart(2, "0");
    const rawYear = slashMatch[3];
    const year = rawYear
      ? rawYear.length === 2
        ? `20${rawYear}`
        : rawYear
      : String(referenceDate.getFullYear());
    return {
      date: `${year}-${month}-${day}`,
      cleaned: sentence.replace(slashMatch[0], " "),
    };
  }

  if (/\byesterday\b/i.test(sentence)) {
    const yesterday = new Date(referenceDate);
    yesterday.setDate(yesterday.getDate() - 1);
    return {
      date: formatLocalIsoDate(yesterday),
      cleaned: sentence.replace(/\byesterday\b/i, " "),
    };
  }

  if (/\btoday\b/i.test(sentence)) {
    return {
      date: formatLocalIsoDate(referenceDate),
      cleaned: sentence.replace(/\btoday\b/i, " "),
    };
  }

  return {
    date: formatLocalIsoDate(referenceDate),
    cleaned: sentence,
  };
}

function extractPetName(sentence: string): string {
  // Prefer names immediately following common care verbs or prepositions (e.g. "Gave Milo...", "Took Bella...")
  const objectNameMatch = sentence.match(
    /\b(?:gave|took|fed|for|with|noticed|checked|weighed|walked)\s+([A-Z][a-z]{1,20})\b/
  );
  if (objectNameMatch && !NON_PET_LEADING_WORDS.has(objectNameMatch[1])) {
    return objectNameMatch[1];
  }

  // Otherwise check the leading word if it looks like a proper name
  const leadingMatch = sentence.trim().match(/^([A-Z][a-z]{1,20})\b/);
  if (leadingMatch && !NON_PET_LEADING_WORDS.has(leadingMatch[1])) {
    return leadingMatch[1];
  }

  // Fallback: any capitalized word that isn't a common sentence starter
  const tokens = sentence.match(/\b[A-Z][a-z]{1,20}\b/g) ?? [];
  const candidate = tokens.find((token) => !NON_PET_LEADING_WORDS.has(token));
  return candidate ?? "Unknown Pet";
}

function classifyCategory(sentence: string): NoteCategory {
  const match = CATEGORY_RULES.find((rule) => rule.pattern.test(sentence));
  return match ? match.category : "Other";
}

function buildSummary(cleanedSentence: string, petName: string): string {
  let text = cleanedSentence.replace(/\s+/g, " ").trim();

  if (petName !== "Unknown Pet") {
    const leadingPetRegex = new RegExp(`^${petName}(?:'s)?\\s+`, "i");
    text = text.replace(leadingPetRegex, "");
  }

  text = text.replace(/^[,.\-:\s]+|[,.\s]+$/g, "").trim();
  if (!text) {
    text = cleanedSentence.replace(/\s+/g, " ").trim();
  }

  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Deterministic placeholder parser that extracts pet name, ISO date,
 * health category, and a concise summary from a natural-language sentence.
 */
export function parseNoteSentence(
  sentence: string,
  referenceDate: Date = new Date()
): ParsedPetNote {
  const trimmed = sentence.trim();
  const { date, cleaned } = extractDate(trimmed, referenceDate);
  const petName = extractPetName(trimmed);
  const category = classifyCategory(trimmed);
  const summary = buildSummary(cleaned, petName);

  return {
    petName,
    date,
    category,
    summary,
  };
}
