# EcoSort AI — System Design Document

## 1. User Stories & Acceptance Criteria

### US-01: Scan a Waste Item
> As a Pakistani household or campus user, I want to take or upload a photo of a waste item so that I immediately know which bin to use and how to dispose of it in English or Urdu.

**Acceptance Criteria:**
- Accepts JPG/PNG up to 5 MB; rejects other file types with a clear message before calling AI.
- Compresses/resizes image in the browser to max 1280px before upload.
- Enforces per-user daily limit of 20 scans/day.
- Shows loading indicator while analyzing.
- If AI confidence < 60%, asks the user to retake a clearer photo without saving.
- Displays item name, category, confidence %, bin color, disposal steps, Pakistan local tip, and an informational disclaimer.
- Saves the scan to the user's personal history.

### US-02: Authentication & Data Privacy
> As a user, I want to register, log in, and log out so that my scan history and impact stats are private and persist across sessions.

**Acceptance Criteria:**
- Passwords hashed with bcrypt (cost 10); sessions stored in HTTP-only JWT cookie.
- Protected pages (`/scan`, `/scans/[id]`, `/history`, `/dashboard`, `/settings`) redirect unauthenticated visitors to `/login`.
- Every API query filters by `userId`; User B cannot view, edit, or delete User A's scan (returns 404).

### US-03: Scan History & Deletion
> As a user, I want to browse, search, filter, and delete my past scans so that I can revisit disposal advice or clean up unwanted scans.

**Acceptance Criteria:**
- Paginated list of scans belonging only to the logged-in user.
- Search by item name and filter by category.
- Delete confirmation removes the scan from MongoDB and cleans up its Vercel Blob photo.

### US-04: Impact Dashboard & Feedback
> As a user, I want to see my recycling rate and category trends, and report whether each AI result was accurate.

**Acceptance Criteria:**
- Dashboard shows total scans, recycling rate %, average confidence %, scans left today, category bar chart, and 14-day trend chart.
- Result page includes a "Was this correct?" feedback box saved to MongoDB.

---

## 2. System Architecture

```mermaid
flowchart LR
  Browser["User Browser (Phone / Laptop)\nNext.js React UI + 1280px Image Compression"]
  Backend["Vercel Serverless Backend (Node.js)\nNext.js API Routes + Proxy Auth + Zod Validation"]
  DB["MongoDB Atlas\n(users, scans, feedback)"]
  Blob["Vercel Blob\n(Uploaded Waste Photos)"]
  AI["Gemini Vision & Text API\n(Isolated in lib/ai.js)"]
  Rules["Local Pakistan Dataset\n(/data/pakistan-disposal-rules.json)"]

  Browser -->|HTTPS + HTTP-only JWT Cookie| Backend
  Backend -->|Cached Mongoose Connection| DB
  Backend -->|put / del| Blob
  Backend -->|Step 1 Vision + Step 2 Advice| AI
  Backend -->|Ground Advice| Rules
```

---

## 3. Database Schema (MongoDB + Mongoose)

| Collection | Key Fields | Indexes & Relationships |
| --- | --- | --- |
| `users` | `_id`, `name`, `email` (unique), `passwordHash` (`select: false`), `preferredLanguage` (`en` \| `ur`), `createdAt` | Unique index on `email`. Has many `scans` and `feedback`. |
| `scans` | `_id`, `userId`, `imageUrl`, `userNote`, `itemName`, `category`, `confidence`, `recyclable`, `binColor`, `binName`, `language`, `advice { summary, steps[], localTip }`, `modelVersion`, `createdAt` | Compound indexes `{ userId: 1, createdAt: -1 }` and `{ userId: 1, category: 1 }`. Belongs to `User`. |
| `feedbacks` | `_id`, `scanId`, `userId`, `wasCorrect`, `suggestedCategory`, `comment`, `createdAt` | Unique compound index `{ scanId: 1, userId: 1 }`. Belongs to `Scan` and `User`. |

---

## 4. API Design

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Deployment & env readiness check | Public |
| `POST` | `/api/auth/register` | Create user (Zod + bcrypt + rate limit) | Public |
| `POST` | `/api/auth/login` | Verify credentials, set HTTP-only JWT cookie (rate limited) | Public |
| `POST` | `/api/auth/logout` | Clear session cookie | Public |
| `GET` / `PATCH` | `/api/auth/me` | Read or update current user's name & language (`en`/`ur`) | User |
| `POST` | `/api/scans` | Run 7-step AI scan pipeline & save to MongoDB + Vercel Blob | User |
| `GET` | `/api/scans?page=1&category=...&q=...` | Paginated & filterable scan history | User |
| `GET` | `/api/scans/:id` | Single scan + feedback (only if owned by user) | User |
| `DELETE` | `/api/scans/:id` | Delete scan, feedback & Blob photo (only if owned by user) | User |
| `POST` | `/api/scans/:id/feedback` | Save/update "Was this correct?" feedback | User |
| `GET` | `/api/stats` | Aggregated dashboard KPIs & Recharts data | User |

---

## 5. 7-Step AI Pipeline (Level 3 AI Integration)

1. **Input**: Photo (file upload or webcam) + optional note + language (`en`/`ur`).
2. **Validate**: Auth check, JPG/PNG only, max 5 MB, Zod note check, 20 scans/day limit.
3. **Prepare**: Browser-side resize/compress to max 1280px; load user language context.
4. **AI Model (Step 1 — Vision)**: Gemini Vision returns structured JSON `{ category, itemName, confidence, reasoning }`.
5. **Verify & Ground (Step 2)**: Zod validation with automatic 1-time retry on bad JSON; reject `< 60%` confidence with a retake prompt; combine detected item with `/data/pakistan-disposal-rules.json` to generate tailored EN/UR advice (with safe local-rule fallback).
6. **Store**: Upload image to Vercel Blob (no disk writes); save full record + `modelVersion` in MongoDB.
7. **Present**: Structured result card with bin color, confidence bar, disposal steps, disclaimer, and feedback box.

---

## 6. Test-Case Table (Fill in Results During Stage 8 Testing)

| ID | Test Case | Steps | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-01 | Register valid account | Open `/register`, fill valid fields, submit | Account created, redirected to `/dashboard` | Pending |
| TC-02 | Register duplicate email | Submit an email already registered | 409 error: "An account with this email already exists." | Pending |
| TC-03 | Login with wrong password | Submit wrong password on `/login` | 401 error: "Invalid email or password." | Pending |
| TC-04 | Protected route redirect | Visit `/scan` while logged out | Redirected to `/login?next=/scan` | Pending |
| TC-05 | Upload non-image file | Try uploading a `.pdf` to `/api/scans` | 400 error: "Only JPG and PNG images are allowed." | Pending |
| TC-06 | Valid waste scan (English) | Upload clear plastic bottle photo | Result card shows `plastic`, Blue bin, steps, saved to history | Pending |
| TC-07 | Valid waste scan (Urdu) | Switch to Urdu, upload banana peel photo | Advice & steps rendered in Urdu (RTL) | Pending |
| TC-08 | Low-confidence photo | Upload blurry/dark image | 422 prompt asking user to retake clearer photo | Pending |
| TC-09 | Cross-user access control | Log in as User B, open User A's `/scans/:id` | 404 Not Found | Pending |
| TC-10 | Submit feedback & delete scan | Click "Was this correct?", then delete scan | Feedback persisted; delete removes scan from DB & history | Pending |
