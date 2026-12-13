# EcoSort AI

**AI-powered waste sorting web app for Pakistan** — snap or upload a photo of any waste item to identify its category, get bin color & disposal advice in **English or Urdu**, save your scan history, and track your environmental impact.

- **Live URL:** `https://<your-project>.vercel.app` *(replace with your live Vercel URL)*
- **GitHub Repository:** https://github.com/umarbokhari/ecosort-ai

---

## Problem & Target Users

Households and university students in Pakistan often struggle to know whether an item is recyclable, compostable, hazardous, or general waste—and generic global chatbots don't account for local sorting practices (such as *kabaria*/*raddi* recycling channels or Urdu instructions) or track sorting habits over time.

EcoSort AI solves this with a mobile-first, bilingual (**English & Urdu**) AI workflow that pairs vision classification with a curated local Pakistan disposal-rules dataset and a personal impact dashboard.

---

## Key Features

- **Authentication & Privacy**: Sign up, log in, log out (`bcryptjs` cost 10 + HTTP-only `jose` JWT cookie), Next.js `proxy.js` route protection, and strict per-user `userId` scoping on every query.
- **7-Step AI Scan Pipeline**: Upload or webcam capture → browser-side 1280px compression → JPG/PNG & 5 MB validation → 20 scans/day per-user limit → Gemini Vision JSON → Zod validation (retry once on bad JSON, retake prompt if confidence `< 60%`) → grounded with `/data/pakistan-disposal-rules.json` for tailored EN/UR advice → stored in Vercel Blob + MongoDB.
- **Scan History**: Paginated history with search, category filter, and inline-confirmed deletion (cleans up Vercel Blob image).
- **Impact Dashboard**: Recharts bar chart (scans per category), 14-day trend chart, recycling rate %, average confidence %, and daily quota counter.
- **Feedback Loop**: "Was this correct?" thumbs-up/down + optional correction saved to MongoDB (`Feedback` collection).
- **Bilingual UI (English / Urdu)**: One-click **EN / اردو** toggle in the navbar and Settings page with automatic RTL layout.
- **AI Evaluation Harness**: `/eval/run-eval.mjs` runs 30+ labeled waste photos through the pipeline and generates an accuracy table and failure list (`eval/results.md`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui, Lucide Icons |
| Backend | Next.js API Route Handlers (Node.js) |
| Database | MongoDB Atlas + Mongoose (serverless cached connection in `lib/db.js`) |
| Auth | Custom JWT (`jose`, HTTP-only cookie) + `bcryptjs` (cost 10) |
| File Storage | Vercel Blob (`@vercel/blob`) |
| Validation | Zod (`lib/validators.js`) on every API request and every AI response |
| Charts | Recharts |
| AI Provider | Google Gemini (`@google/genai`), isolated in `lib/ai.js` via `AI_API_KEY` & `AI_MODEL` |
| Hosting | Vercel |

---

## Project Structure

```text
ecosort-ai/
├── app/                     # App Router pages & /api route handlers
├── components/              # Reusable UI components & shadcn/ui primitives
├── lib/                     # db.js, ai.js, prompts.js, auth.js, session.js, validators.js, rateLimit.js, disposalRules.js, imageCompress.js, i18n.js
├── models/                  # Mongoose models (User.js, Scan.js, Feedback.js)
├── data/                    # pakistan-disposal-rules.json (EN + UR local dataset)
├── eval/                    # Evaluation script (run-eval.mjs) & dataset.json
├── docs/                    # DESIGN.md (user stories, architecture, schema, API, test cases)
├── proxy.js                 # Next.js 16 route protection middleware
└── .env.example             # Environment variable template (no real secrets)
```

---

## Running Locally

### Prerequisites
- Node.js 20+ and npm
- MongoDB Atlas free cluster (with `0.0.0.0/0` Network Access)
- Google Gemini API key (https://aistudio.google.com/apikey)
- Vercel Blob token (`BLOB_READ_WRITE_TOKEN`)

### Setup Steps
```bash
git clone https://github.com/umarbokhari/ecosort-ai.git
cd ecosort-ai
npm install
cp .env.example .env.local
```

Fill in `.env.local` with your real values (see `.env.example` for all required variable names), then start the dev server:

```bash
npm run dev
```

Open http://localhost:3000.

---

## Running AI Evaluation (30+ Labeled Images)

1. Place your labeled JPG/PNG waste photos inside `eval/images/` matching `eval/dataset.json`.
2. Run:
   ```bash
   npm run eval
   ```
3. Review the accuracy table and failure list in `eval/results.md` (ready for your final project report).

---

## Test Account Credentials (for Evaluator)

- **Email:** *(add a test account email after registering one on your live Vercel URL)*
- **Password:** *(add test account password)*

---

## Disclaimer & Credits

- **Disclaimer**: EcoSort AI provides informational, AI-assisted waste disposal guidance. Always follow local municipal or hazardous-waste regulations.
- **Libraries**: Next.js, React, Tailwind CSS, shadcn/ui, Mongoose, Zod, Recharts, Lucide, `@google/genai`, `@vercel/blob`, `bcryptjs`, `jose`.
