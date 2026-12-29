"use client";

import { useEffect, useMemo, useState } from "react";
import { NoteCard } from "@/components/NoteCard";
import { NoteComposer } from "@/components/NoteComposer";
import {
  NOTE_CATEGORIES,
  NoteCategory,
  ParseNoteApiResponse,
  ParseNoteErrorResponse,
  ParsedPetNote,
  PetHealthNote,
} from "@/types/note";

const STORAGE_KEY = "pet-health-notes-v1";

function getLocalTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createNoteId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadStoredNotes(): PetHealthNote[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PetHealthNote[]) : [];
  } catch {
    return [];
  }
}

export function PetNotesApp() {
  const [notes, setNotes] = useState<PetHealthNote[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastParser, setLastParser] = useState<"ai" | "placeholder" | null>(
    null
  );
  const [selectedPet, setSelectedPet] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<
    NoteCategory | "All"
  >("All");

  useEffect(() => {
    setNotes(loadStoredNotes());
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage quota or private-browsing errors
    }
  }, [notes, hasLoaded]);

  const petNames = useMemo(() => {
    const unique = Array.from(new Set(notes.map((note) => note.petName)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [notes]);

  useEffect(() => {
    if (selectedPet !== "All" && !petNames.includes(selectedPet)) {
      setSelectedPet("All");
    }
  }, [petNames, selectedPet]);

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      if (selectedPet !== "All" && note.petName !== selectedPet) {
        return false;
      }
      if (selectedCategory !== "All" && note.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [notes, selectedPet, selectedCategory]);

  async function handleAddNote(sentence: string) {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/parse-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sentence,
          referenceDate: getLocalTodayIsoDate(),
        }),
      });

      const payload = (await response.json()) as
        | ParseNoteApiResponse
        | ParseNoteErrorResponse;

      if (!response.ok || "error" in payload) {
        const message =
          "error" in payload ? payload.error : "Could not parse your note.";
        setErrorMessage(message);
        return;
      }

      const timestamp = new Date().toISOString();
      const newNotes: PetHealthNote[] = payload.notes.map((parsed) => ({
        id: createNoteId(),
        rawSentence: sentence,
        createdAt: timestamp,
        ...parsed,
      }));

      setLastParser(payload.parser);
      setNotes((prev) => [...newNotes, ...prev]);
    } catch {
      setErrorMessage("Network error while parsing note. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleUpdateNote(id: string, updates: ParsedPetNote) {
    setNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, ...updates } : note))
    );
  }

  function handleDeleteNote(id: string) {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 px-4 pb-12 pt-6">
      <header className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Pet Health Notes
          </h1>
          <div className="flex items-center gap-1.5">
            {lastParser && (
              <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                {lastParser === "ai" ? "Gemini AI" : "Local parser"}
              </span>
            )}
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              {notes.length} {notes.length === 1 ? "log" : "logs"}
            </span>
          </div>
        </div>
        <p className="text-sm text-stone-600">
          Jot down a quick sentence and we&apos;ll organize it by pet, date, and
          category.
        </p>
      </header>

      <NoteComposer
        onSubmitSentence={handleAddNote}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
      />

      {notes.length > 0 && (
        <section aria-label="Filter notes" className="space-y-2.5">
          {petNames.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {(["All", ...petNames] as const).map((pet) => (
                <button
                  key={pet}
                  type="button"
                  onClick={() => setSelectedPet(pet)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    selectedPet === pet
                      ? "bg-stone-900 text-white"
                      : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {pet}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(["All", ...NOTE_CATEGORIES] as const).map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedCategory === category
                    ? "bg-emerald-700 text-white"
                    : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Logged health notes" className="space-y-3">
        {filteredNotes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-4 py-8 text-center">
            <p className="text-sm font-medium text-stone-700">
              {notes.length === 0
                ? "No health notes logged yet"
                : "No notes match the selected filter"}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {notes.length === 0
                ? "Tap an example above or type your first note to see it parsed."
                : "Try selecting All to view every logged entry."}
            </p>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={handleDeleteNote}
              onUpdate={handleUpdateNote}
            />
          ))
        )}
      </section>
    </main>
  );
}
