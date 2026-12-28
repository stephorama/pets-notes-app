# Pet Health Notes

A mobile-friendly Next.js (TypeScript) and Tailwind CSS app for logging natural-language pet health notes.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (best viewed at a mobile width or in device preview).

## Placeholder Parsing API

`POST /api/parse-note`

Request body:

```json
{
  "sentence": "Milo got 10mg Apoquel with breakfast today"
}
```

Response (`200 OK`):

```json
{
  "petName": "Milo",
  "date": "2026-12-16",
  "category": "Medication",
  "summary": "Got 10mg Apoquel with breakfast"
}
```

The current parser in `src/lib/parseNotePlaceholder.ts` uses deterministic keyword and pattern rules as a drop-in placeholder until an AI model is connected.
