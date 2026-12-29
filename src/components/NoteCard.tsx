"use client";

import { FormEvent, useState } from "react";
import {
  NOTE_CATEGORIES,
  NoteCategory,
  ParsedPetNote,
  ParsedPetNoteSchema,
  PetHealthNote,
} from "@/types/note";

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
  onUpdate: (id: string, updates: ParsedPetNote) => void;
}

export function NoteCard({ note, onDelete, onUpdate }: NoteCardProps) {
  const [showRaw, setShowRaw] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftPetName, setDraftPetName] = useState(note.petName);
  const [draftDate, setDraftDate] = useState(note.date);
  const [draftCategory, setDraftCategory] = useState<NoteCategory>(
    note.category
  );
  const [draftSummary, setDraftSummary] = useState(note.summary);
  const [editError, setEditError] = useState<string | null>(null);

  function startEditing() {
    setDraftPetName(note.petName);
    setDraftDate(note.date);
    setDraftCategory(note.category);
    setDraftSummary(note.summary);
    setEditError(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    setEditError(null);
    setIsEditing(false);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = ParsedPetNoteSchema.safeParse({
      petName: draftPetName,
      date: draftDate,
      category: draftCategory,
      summary: draftSummary,
    });

    if (!validation.success) {
      setEditError(validation.error.issues[0]?.message ?? "Invalid note data.");
      return;
    }

    onUpdate(note.id, validation.data);
    setEditError(null);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <article className="rounded-2xl border border-emerald-300 bg-white p-4 shadow-sm">
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`edit-pet-${note.id}`}
                className="mb-1 block text-xs font-medium text-stone-600"
              >
                Pet name
              </label>
              <input
                id={`edit-pet-${note.id}`}
                type="text"
                value={draftPetName}
                onChange={(event) => setDraftPetName(event.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor={`edit-date-${note.id}`}
                className="mb-1 block text-xs font-medium text-stone-600"
              >
                Date
              </label>
              <input
                id={`edit-date-${note.id}`}
                type="date"
                value={draftDate}
                onChange={(event) => setDraftDate(event.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`edit-category-${note.id}`}
              className="mb-1 block text-xs font-medium text-stone-600"
            >
              Category
            </label>
            <select
              id={`edit-category-${note.id}`}
              value={draftCategory}
              onChange={(event) =>
                setDraftCategory(event.target.value as NoteCategory)
              }
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
            >
              {NOTE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`edit-summary-${note.id}`}
              className="mb-1 block text-xs font-medium text-stone-600"
            >
              Summary
            </label>
            <textarea
              id={`edit-summary-${note.id}`}
              rows={2}
              value={draftSummary}
              onChange={(event) => setDraftSummary(event.target.value)}
              className="w-full resize-none rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          {editError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              {editError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={cancelEditing}
              className="min-h-[38px] rounded-xl border border-stone-200 px-3.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[38px] rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white transition hover:bg-emerald-800"
            >
              Save
            </button>
          </div>
        </form>
      </article>
    );
  }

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

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={startEditing}
            aria-label={`Edit note for ${note.petName}`}
            className="min-h-[36px] rounded-lg px-2.5 text-xs font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            Edit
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
      </div>

      {showRaw && (
        <p className="mt-2 rounded-xl bg-stone-50 px-3 py-2 text-xs italic text-stone-600">
          &ldquo;{note.rawSentence}&rdquo;
        </p>
      )}
    </article>
  );
}
