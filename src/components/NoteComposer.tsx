"use client";

import { FormEvent, useState } from "react";

const EXAMPLE_NOTES = [
  "Milo got 10mg Apoquel with breakfast today",
  "Luna threw up twice yesterday",
  "Took Bella to the vet for her rabies booster on 2026-12-10",
  "Weighed Max at 42 lbs",
] as const;

interface NoteComposerProps {
  onSubmitSentence: (sentence: string) => Promise<void>;
  isSubmitting: boolean;
  errorMessage: string | null;
}

export function NoteComposer({
  onSubmitSentence,
  isSubmitting,
  errorMessage,
}: NoteComposerProps) {
  const [sentence, setSentence] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = sentence.trim();
    if (!trimmed || isSubmitting) {
      return;
    }

    await onSubmitSentence(trimmed);
    setSentence("");
  }

  return (
    <section
      aria-label="Log a pet health note"
      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <label
          htmlFor="note-sentence"
          className="block text-sm font-medium text-stone-700"
        >
          What happened today?
        </label>
        <textarea
          id="note-sentence"
          name="sentence"
          rows={3}
          value={sentence}
          onChange={(event) => setSentence(event.target.value)}
          placeholder="e.g., Milo got 10mg Apoquel with breakfast today"
          disabled={isSubmitting}
          className="w-full resize-none rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-base text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60"
        />

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-stone-500">Quick examples</p>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_NOTES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setSentence(example)}
                disabled={isSubmitting}
                className="rounded-full border border-stone-200 bg-stone-100 px-3 py-1.5 text-left text-xs text-stone-700 transition hover:bg-stone-200 active:scale-[0.99] disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={!sentence.trim() || isSubmitting}
          className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-stone-300"
        >
          {isSubmitting ? "Parsing note..." : "Log Health Note"}
        </button>
      </form>
    </section>
  );
}
