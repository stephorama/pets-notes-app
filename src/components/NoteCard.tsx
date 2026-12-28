"use client";

import { useState } from "react";
import { NoteCategory, PetHealthNote } from "@/types/note";

const CATEGORY_STYLES: Record<NoteCategory, string> = {
  Medication: "bg-sky-50 text-sky-800 border-sky-200",
  Symptom: "bg-rose-50 text-rose-800 border-rose-200",
  "Vet Visit": "bg-violet-50 text-violet-800 border-violet-200",
  Diet: "bg-amber-50 text-amber-800 border-amber-200",
  Behavior: "bg-teal-50 text-teal-800 border-teal-200",
  Wellness: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Other: "bg-stone-100 text-stone-700 border-stone-200",
};

function formatDisplayDate(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface NoteCardProps {
  note: PetHealthNote;
  onDelete: (id: string) => void;
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const [showRaw, setShowRaw] = useState(false);

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold text-stone-900">
            {note.petName}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${CATEGORY_STYLES[note.category]}`}
          >
            {note.category}
          </span>
        </div>
        <time
          dateTime={note.date}
          className="shrink-0 text-xs font-medium text-stone-500"
        >
          {formatDisplayDate(note.date)}
        </time>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-stone-800">
        {note.summary}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
        <button
          type="button"
          onClick={() => setShowRaw((prev) => !prev)}
          className="min-h-[36px] text-xs font-medium text-stone-500 underline-offset-2 hover:text-stone-800 hover:underline"
        >
          {showRaw ? "Hide original" : "View original"}
        </button>

        <button
          type="button"
          onClick={() => onDelete(note.id)}
          aria-label={`Delete note for ${note.petName}`}
          className="min-h-[36px] rounded-lg px-2.5 text-xs font-medium text-stone-500 transition hover:bg-rose-50 hover:text-rose-700"
        >
          Delete
        </button>
      </div>

      {showRaw && (
        <p className="mt-2 rounded-xl bg-stone-50 px-3 py-2 text-xs italic text-stone-600">
          &ldquo;{note.rawSentence}&rdquo;
        </p>
      )}
    </article>
  );
}
