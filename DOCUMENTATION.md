# AI Creative Assessment — Project Documentation

> **Version:** 0.1.0
> **Framework:** Next.js 16.2.6 (App Router)
> **Last Updated:** 2025-05

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Getting Started](#3-getting-started)
4. [Project Structure](#4-project-structure)
5. [Application Flow](#5-application-flow)
6. [Routing & Pages](#6-routing--pages)
7. [API Reference](#7-api-reference)
8. [Data Models & Types](#8-data-models--types)
9. [Classification Algorithm](#9-classification-algorithm)
10. [Google Sheets Integration](#10-google-sheets-integration)
11. [Form System](#11-form-system)
12. [Component Architecture](#12-component-architecture)
13. [Authentication & Security](#13-authentication--security)
14. [Styling & Design System](#14-styling--design-system)
15. [Environment Variables Reference](#15-environment-variables-reference)

---

## 1. Project Overview

**Name:** ai-classifier-dashboard

**Description:** A web-based AI readiness assessment platform for corporate creative teams. The system collects employee data through two forms — a survey (self-reported experience/attitudes) and a technical assessment (knowledge test) — then uses a deterministic scoring algorithm to classify each employee into one of three readiness levels: **Beginner**, **Intermediate**, or **Advanced**. Results are stored in Google Sheets and visualized in an admin dashboard.

**Business Purpose:** Enable L&D (Learning & Development) teams to run targeted AI training workshops by pre-classifying participants based on their actual AI literacy, ensuring each session is tailored to the right skill level.

**Key Features:**

- Dynamic, admin-configurable survey and assessment forms
- Deterministic scoring algorithm with transparent rationale
- OpenAI-based classifier (alternative, available via code)
- Real-time admin dashboard with distribution charts, employee details, and survey insights
- Google Sheets as the data backend (no database required)
- Auto-save form drafts via localStorage
- JWT session-based admin authentication
- Cloudflare Pages deployment via OpenNext

---

## 2. Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.2.6 | React framework (App Router) |
| React | 19.2.4 | UI library |
| React DOM | 19.2.4 | DOM rendering |
| Tailwind CSS | 4.x | Utility-first CSS |
| Recharts | 3.8.1 | Chart library (dashboard visualizations) |
| Lucide React | 1.14.0 | Icon library |

### Backend / Data

| Technology | Version | Purpose |
|---|---|---|
| Google Sheets API | v4 | Data storage backend |
| Zod | 4.4.3 | Schema validation |
| Jose | 6.2.3 | JWT signing/verification |
| OpenAI | 6.37.0 | AI-powered classification (alternative) |
| server-only | 0.0.1 | Server-only code guard |

### Development & Deployment

| Technology | Version | Purpose |
|---|---|---|
| TypeScript | 5.x | Type safety |
| ESLint | 9.x | Code linting |
| OpenNext Cloudflare | 1.19.9 | Cloudflare Pages adapter |
| Wrangler | 4.90.0 | Cloudflare CLI |
| PostCSS | — | CSS processing |

---

## 3. Getting Started

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** or **pnpm** package manager
- A **Google Cloud** project with Sheets API enabled
- A **Google service account** with access to a Google Spreadsheet

### Clone & Install

```bash
git clone <repository-url>
cd ai-creative-assessment
npm install
```

### Environment Variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual credentials (see [Section 15](#15-environment-variables-reference) for full details).

### Google Sheets Setup

1. **Create a Google Cloud project** at [console.cloud.google.com](https://console.cloud.google.com)
2. **Enable the Google Sheets API** in APIs & Services > Library
3. **Create a service account** in APIs & Services > Credentials
4. **Generate a JSON key** for the service account — this provides the email and private key
5. **Create a Google Spreadsheet** and share it with the service account email (Editor role)
6. **Copy the spreadsheet ID** from the URL: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`

The application will automatically create the following tabs in your spreadsheet:
- `Survey` — employee survey responses
- `Assessment` — employee assessment responses
- `Results` — classification output
- `SurveyQuestions` — configurable survey questions
- `AssessmentQuestions` — configurable assessment questions

### Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### Build & Production

```bash
npm run build
npm run start
```

### Cloudflare Deployment

```bash
# Build for Cloudflare Workers
npm run worker:build

# Preview locally with Wrangler
npm run worker:preview

# Deploy to Cloudflare Pages
npm run worker:deploy
```

---

## 4. Project Structure

```
ai-creative-assessment/
├── src/
│   ├── app/                          # Next.js App Router pages & APIs
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts    # POST — admin login
│   │   │   │   └── logout/route.ts   # POST — admin logout
│   │   │   ├── classify/route.ts     # POST — run classification
│   │   │   ├── questions/route.ts    # GET/POST — manage questions
│   │   │   ├── responses/route.ts    # GET — fetch raw responses
│   │   │   ├── results/route.ts      # GET — fetch classification results
│   │   │   ├── submit-assessment/route.ts  # POST — submit assessment form
│   │   │   ├── submit-survey/route.ts      # POST — submit survey form
│   │   │   └── survey-insights/route.ts    # GET — survey analytics
│   │   ├── assessment/page.tsx       # Assessment form page
│   │   ├── dashboard/page.tsx        # Admin dashboard page
│   │   ├── login/page.tsx            # Admin login page
│   │   ├── survey/page.tsx           # Survey form page
│   │   ├── globals.css               # Global styles & Tailwind theme
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Landing page
│   │   └── favicon.ico
│   ├── components/                   # React UI components
│   │   ├── DashboardHeader.tsx       # Dashboard top bar with actions
│   │   ├── DashboardSkeleton.tsx     # Loading skeleton
│   │   ├── EmployeeDetail.tsx        # Employee detail modal
│   │   ├── EmployeeTable.tsx         # Employee results table
│   │   ├── ManageQuestions.tsx        # Question editor for admin
│   │   ├── ReadinessChart.tsx        # Classification distribution chart
│   │   ├── ResponsesViewer.tsx       # Raw responses viewer
│   │   ├── Scorecards.tsx            # Summary stat cards
│   │   └── SurveyInsights.tsx        # Survey analytics visualizations
│   ├── lib/                          # Core business logic
│   │   ├── data-merger.ts            # Merge survey + assessment by email
│   │   ├── deterministic-classifier.ts  # Rule-based scoring engine
│   │   ├── google-sheets.ts          # High-level Sheets operations
│   │   ├── openai-classifier.ts      # OpenAI-based classifier
│   │   ├── question-defaults.ts      # Default survey & assessment questions
│   │   ├── session.ts                # JWT session management
│   │   ├── sheets-client.ts          # Low-level Google Sheets API client
│   │   └── types.ts                  # TypeScript type definitions
│   └── middleware.ts                 # Route protection middleware
├── docs/                             # Planning documents
│   ├── master_plan.md
│   └── updated_plan.md
├── test-data/
│   └── sample-answers.ts            # Sample test data
├── public/                           # Static assets
├── package.json
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── wrangler.jsonc                    # Cloudflare Workers config
├── open-next.config.ts               # OpenNext config
└── .env.example                      # Environment variable template
```

---

## 5. Application Flow

### User Flow (Employee)

```
Landing Page (/)
  ├── → Survey Form (/survey)
  │     ├── Fetches questions from GET /api/questions?type=survey
  │     ├── Auto-saves draft to localStorage
  │     ├── Fills in Name + dynamic questions
  │     └── Submits → POST /api/submit-survey → Google Sheets "Survey" tab
  │
  └── → Assessment Form (/assessment)
        ├── Fetches questions from GET /api/questions?type=assessment
        ├── Auto-saves draft to localStorage
        ├── Fills in Name, Email, Department + dynamic questions
        └── Submits → POST /api/submit-assessment → Google Sheets "Assessment" tab
```

### Admin Flow

```
Login (/login)
  └── POST /api/auth/login → JWT session cookie (7-day expiry)
      │
      └── Dashboard (/dashboard)
            ├── Tab: Results — GET /api/results
            │     ├── Scorecards (Beginner/Intermediate/Advanced counts)
            │     ├── ReadinessChart (bar chart)
            │     ├── EmployeeTable (sortable table)
            │     └── EmployeeDetail (modal with rationale)
            │
            ├── Tab: Classify — POST /api/classify
            │     ├── Fetches Survey + Assessment data
            │     ├── Merges by email
            │     ├── Runs deterministic classifier
            │     ├── Writes results to Google Sheets "Results" tab
            │     └── Returns DashboardData
            │
            ├── Tab: Survey Insights — GET /api/survey-insights
            │     ├── Tools used, friction points, sentiment
            │     ├── Creative tasks breakdown
            │     └── Custom "Other" answers aggregation
            │
            ├── Tab: Questions — ManageQuestions component
            │     ├── GET /api/questions?type=survey
            │     ├── GET /api/questions?type=assessment
            │     └── POST /api/questions?type=... (save changes)
            │
            └── Tab: Responses — GET /api/responses
                  ├── Raw survey responses table
                  └── Raw assessment responses table
```

### Data Lifecycle

```
1. Employee submits Survey        → Google Sheets "Survey" tab
2. Employee submits Assessment    → Google Sheets "Assessment" tab
3. Admin triggers Classification  → Merge by email → Score → "Results" tab
4. Dashboard reads "Results" tab  → Display charts, tables, details
```

---

## 6. Routing & Pages

### Route Table

| Route | Type | Auth | Description |
|---|---|---|---|
| `/` | Page | Public | Landing page with links to Survey and Assessment |
| `/survey` | Page | Public | Gen AI Awareness Survey form |
| `/assessment` | Page | Public | Gen AI Technical Assessment form |
| `/login` | Page | Public* | Admin login (redirects to `/dashboard` if already authed) |
| `/dashboard` | Page | **Protected** | Admin dashboard with tabs |
| `/api/auth/login` | API | Public | POST — authenticate admin |
| `/api/auth/logout` | API | Public | POST — clear session |
| `/api/submit-survey` | API | Public | POST — submit survey form |
| `/api/submit-assessment` | API | Public | POST — submit assessment form |
| `/api/questions` | API | GET: Public, POST: Protected | Question management |
| `/api/classify` | API | **Protected** | POST — run classification |
| `/api/results` | API | **Protected** | GET — fetch results |
| `/api/responses` | API | **Protected** | GET — fetch raw data |
| `/api/survey-insights` | API | **Protected** | GET — survey analytics |

### Middleware Logic

The middleware (`src/middleware.ts`) runs on all routes except `/api/*`, `_next/static/*`, `_next/image/*`, and `*.png` files.

**Protected routes:** `/dashboard`
- If no valid session cookie → redirect to `/login`

**Public routes:** `/`, `/login`, `/survey`, `/assessment`
- If authenticated and visiting `/login` → redirect to `/dashboard`

---

## 7. API Reference

### POST `/api/auth/login`

Authenticate admin user and create session.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `{ success: true }` | Login successful, session cookie set |
| 401 | `{ error: "Invalid username or password" }` | Bad credentials |
| 500 | `{ error: "An unexpected error occurred" }` | Server error |

**Business Logic:** Compares credentials against `ADMIN_USERNAME` and `ADMIN_PASSWORD` env vars. On success, creates a JWT session via `createSession("admin")`.

---

### POST `/api/auth/logout`

Clear admin session.

**Request Body:** None

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `{ success: true }` | Session cookie deleted |

---

### POST `/api/submit-survey`

Submit a completed survey form.

**Request Body:**
```json
{
  "Name": "string (required, min 2 chars)",
  "...dynamicQuestionKey": "string"
}
```

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `{ success: true }` | Data appended to "Survey" tab |
| 400 | `{ error: "Validation failed", details: ZodIssue[] }` | Validation error |
| 500 | `{ error: "Failed to submit survey" }` | Server error |

**Validation:** Uses Zod schema requiring `Name` (min 2 chars). All other fields pass through via `.passthrough()`.

---

### POST `/api/submit-assessment`

Submit a completed assessment form.

**Request Body:**
```json
{
  "Name": "string (required, min 2 chars)",
  "Email": "string (required, valid email)",
  "Department": "string (required, min 2 chars)",
  "...dynamicQuestionKey": "string"
}
```

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `{ success: true }` | Data appended to "Assessment" tab |
| 400 | `{ error: "Validation failed", details: ZodIssue[] }` | Validation error |
| 500 | `{ error: "Failed to submit assessment" }` | Server error |

**Validation:** Uses Zod schema requiring `Name` (min 2 chars), `Email` (valid email), `Department` (min 2 chars). All other fields pass through.

---

### GET `/api/questions?type={survey|assessment}`

Fetch questions for the specified form type. Returns defaults and seeds them to the sheet if none exist.

**Query Parameters:**

| Param | Values | Required |
|---|---|---|
| `type` | `survey`, `assessment` | Yes |

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `Question[]` | Array of question objects |
| 400 | `{ error: "Invalid type" }` | Missing or invalid type param |
| 500 | `{ error: string }` | Server error |

---

### POST `/api/questions?type={survey|assessment}`

Update questions for the specified form type. Requires admin session.

**Query Parameters:**

| Param | Values | Required |
|---|---|---|
| `type` | `survey`, `assessment` | Yes |

**Request Body:** `Question[]` — array of question objects

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `{ success: true }` | Questions updated |
| 401 | `{ error: "Unauthorized" }` | No session |
| 400 | `{ error: "Invalid type" }` | Missing or invalid type param |
| 500 | `{ error: string }` | Server error |

---

### POST `/api/classify`

Run the deterministic classification on all employees. Merges survey + assessment data, scores each employee, writes results to Google Sheets, and returns dashboard data.

**Request Body:** None

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `DashboardData` | Classification results with distribution |
| 401 | `{ error: "Unauthorized" }` | No session |
| 404 | `{ error: "No data found..." }` | No survey/assessment data |
| 500 | `{ error: string }` | Classification error |

**Business Logic:**
1. Fetch Survey and Assessment data from Google Sheets
2. Merge by email via `mergeEmployeeData()`
3. Score each employee via `classifyEmployees()` (deterministic)
4. Write results to "Results" tab
5. Return `DashboardData` with distribution counts

---

### GET `/api/results`

Fetch the last classification results from the "Results" tab.

**Request Body:** None

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `DashboardData` | Results with distribution |
| 401 | `{ error: "Unauthorized" }` | No session |
| 500 | `{ error: string }` | Server error |

---

### GET `/api/responses`

Fetch raw survey and assessment responses.

**Request Body:** None

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `{ survey: SheetRow[], assessment: SheetRow[] }` | Raw response data |
| 401 | `{ error: "Unauthorized" }` | No session |
| 500 | `{ error: string }` | Server error |

---

### GET `/api/survey-insights`

Fetch aggregated survey analytics with 60-second cache revalidation.

**Request Body:** None

**Responses:**

| Status | Body | Description |
|---|---|---|
| 200 | `SurveyInsightsResponse` | Aggregated analytics (see below) |
| 401 | `{ error: "Unauthorized" }` | No session |
| 500 | `{ error: string }` | Server error |

**Response Shape:**
```json
{
  "totalRespondents": "number",
  "toolsUsed": { "string": "number" },
  "biggestFriction": { "string": "number" },
  "creativeTasks": { "string": "number" },
  "aiSentiment": { "string": "number" },
  "aiExperience": { "string": "number" },
  "othersList": ["string"],
  "customTools": { "string": "number" }
}
```

**Business Logic:** Processes all survey rows, counting responses for each option. Normalizes custom "Other" tool names using a mapping function (e.g., "chatgpt" → "ChatGPT"). Pre-populates official options with zero counts for consistent chart display.

---

## 8. Data Models & Types

All types are defined in `src/lib/types.ts`.

### `SheetRow`

Represents a single row of data from any Google Sheets tab.

```typescript
interface SheetRow {
  name: string;              // Employee name (from "Name" or "Nama" column)
  email: string;             // Employee email (from "Email" column)
  department: string;        // Department (from "Department" or "Departemen" column)
  [key: string]: string;     // Dynamic fields for question responses
}
```

### `QuestionType`

Supported form question types.

```typescript
type QuestionType = "text" | "radio" | "checkbox" | "scale" | "select";
```

### `Question`

Defines a single form question.

```typescript
interface Question {
  key: string;               // Unique identifier (e.g., "AI_Experience")
  label: string;             // Question text displayed to user
  type: QuestionType;        // Input type
  options?: string[];        // Choices for radio/checkbox/select
  hasOther?: boolean;        // Show "Other" free-text option
  placeholder?: string;      // Placeholder for text inputs
  min?: number;              // Scale minimum
  max?: number;              // Scale maximum
  minLabel?: string;         // Scale minimum label
  maxLabel?: string;         // Scale maximum label
}
```

### `MergedEmployee`

Combined survey + assessment data for a single employee, merged by email.

```typescript
interface MergedEmployee {
  name: string;
  email: string;
  department: string;
  surveyData: Record<string, string>;     // Survey question responses
  assessmentData: Record<string, string>; // Assessment question responses
  hasSurvey: boolean;                     // Whether survey data exists
  hasAssessment: boolean;                 // Whether assessment data exists
}
```

### `ClassLevel`

The three classification tiers.

```typescript
type ClassLevel = "Beginner" | "Intermediate" | "Advanced";
```

### `ClassificationResult`

Output of the classification algorithm for a single employee.

```typescript
interface ClassificationResult {
  name: string;
  email: string;
  department: string;
  level: ClassLevel;         // Assigned tier
  score: number;             // Total score (0–8 for deterministic)
  sessionFocus: string;      // Workshop session focus for this level
  keyStrength: string;       // Employee's strongest AI-related trait
  recommendedFocus: string;  // Recommended workshop focus area
  rationale: string;         // Explanation for classification
  confidence: number;        // Confidence score (0.0–1.0)
}
```

### `DashboardData`

Aggregated data returned to the dashboard.

```typescript
interface DashboardData {
  results: ClassificationResult[];    // All employee results
  lastClassified: string | null;      // ISO timestamp of last classification
  totalEmployees: number;             // Total count
  classDistribution: {
    Beginner: number;
    Intermediate: number;
    Advanced: number;
  };
}
```

### `SessionPayload`

JWT session token payload (internal).

```typescript
interface SessionPayload {
  userId: string;      // Always "admin"
  expiresAt: Date;     // Session expiration
}
```

---

## 9. Classification Algorithm

The primary classifier is **deterministic** (`src/lib/deterministic-classifier.ts`), providing transparent and reproducible scoring. An alternative **OpenAI-based classifier** (`src/lib/openai-classifier.ts`) is also available in the codebase.

### Deterministic Scoring Breakdown

Total maximum score: **8 points**

#### Knowledge Questions (6 points, 1 each)

| Question | Key | Type | Correct Answer Criteria |
|---|---|---|---|
| Q1 | `AI_Image_Tools` | Checkbox | Must include both "Midjourney" AND "DALL-E" |
| Q2 | `Generative_AI_Meaning` | Radio | Must include "creates new content" AND "based on a prompt" |
| Q3 | `Text_AI_Tasks` | Checkbox | Must include "Writing headlines or copy" AND "Brainstorming campaign concepts" |
| Q4 | `Prompt_Definition` | Radio | Must include "instruction" AND "tell the AI what to create" |
| Q5 | `Better_Prompt` | Radio | Must include "cozy independent coffee shop" AND "warm light" |
| Q9 | `AI_Output_Not_Right` | Radio | Must include "Adjust or rewrite the prompt" |

#### Written Answers (2 points, up to 1 each)

| Question | Key | Scoring |
|---|---|---|
| Q6 | `Good_Prompt_Description` | **1 point:** 8+ words AND contains AI keywords. **0.5 points:** 4+ words. **0 points:** blank/short |
| Q10 | `AI_Tool_Tried` | **1 point:** 8+ words AND contains AI keywords. **0.5 points:** 4+ words. **0 points:** blank/short |

AI keywords used for evaluation: `prompt`, `ai`, `generate`, `midjourney`, `dall-e`, `chatgpt`, `firefly`, `stable diffusion`, `image`, `detail`, `specific`, `iteration`, `style`, `context`, `creative`, `output`, `tool`.

#### Experience Indicators (not scored directly, affects placement)

| Question | Key | Scoring |
|---|---|---|
| Q7 | `AI_Image_Prompt_Experience` | 0: never, 1: once/few times, 2: regularly personal, 3: regularly work |
| Q8 | `AI_Work_Deliverable` | 0: no, 1: modified heavily, 2: as-is/minor edits, 3: normal part |

Combined experience tier:
- `active`: combined score >= 4
- `limited`: combined score >= 2
- `none`: combined score < 2

#### Placement Logic

```
Advanced:      total >= 6  OR  (total >= 4 AND experience === "active")
Intermediate:  total >= 2  OR  (total >= 1 AND experience is "limited" or "active")
Beginner:      everything else
```

#### Confidence Score

```
confidence = min(totalScore / 8, 1)
```

### Session Focus per Level

| Level | Session Focus |
|---|---|
| Beginner | What is Gen AI · Tool orientation · Guided hands-on exercise with a simple brief |
| Intermediate | Prompt structure and iteration · Integrating AI into a real creative workflow · Peer exercise |
| Advanced | Prompt refinement · Advanced techniques · Real brief challenge · Ethics and client transparency |

### OpenAI Classifier (Alternative)

The OpenAI classifier uses `gpt-4o-mini` with JSON mode and a detailed system prompt. It processes employees in batches of 50.

**Key characteristics:**
- Uses `gpt-4o-mini` model with temperature 0.3
- Processes in batches of 50 employees
- Returns structured JSON validated by Zod
- Provides natural language rationale and confidence scores
- Handles missing survey or assessment data gracefully
- `score` field is set to 0 (not calculated by AI)
- `sessionFocus` is empty (not provided by AI)

---

## 10. Google Sheets Integration

### Architecture

The integration uses a custom Google Sheets API client (`src/lib/sheets-client.ts`) that authenticates via service account JWT assertion and manages access tokens with caching.

### Authentication Flow

1. Load `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` from env
2. Create a JWT assertion signed with RS256
3. Exchange assertion for an access token at `https://oauth2.googleapis.com/token`
4. Cache the token until 60 seconds before expiry
5. Use `Authorization: Bearer <token>` for all API calls

### Sheet Tab Structure

| Tab Name | Purpose | Header Row |
|---|---|---|
| `Survey` | Employee survey responses | Dynamic — `Name` + question keys |
| `Assessment` | Employee assessment responses | Dynamic — `Name`, `Email`, `Department` + question keys |
| `Results` | Classification output | `Name`, `Email`, `Department`, `Level`, `Score`, `Session Focus`, `Key Strength`, `Recommended Focus`, `Rationale`, `Confidence`, `Classified At` |
| `SurveyQuestions` | Configurable survey questions | `Key`, `Label`, `Type`, `Options`, `HasOther`, `Placeholder`, `Min`, `Max`, `MinLabel`, `MaxLabel` |
| `AssessmentQuestions` | Configurable assessment questions | Same as SurveyQuestions |

### Data Operations

| Operation | Function | Description |
|---|---|---|
| Read rows | `fetchSheetData(tabName)` | Returns `SheetRow[]` from any tab |
| Append row | `appendSheetData(tabName, data)` | Adds a row; auto-creates new columns if needed |
| Write results | `writeResults(results)` | Clears and rewrites entire "Results" tab |
| Read results | `fetchResults()` | Reads "Results" tab with legacy migration support |
| Fetch questions | `fetchQuestions(tabName)` | Reads question config from tab |
| Update questions | `updateQuestions(tabName, questions)` | Clears and rewrites question tab |
| Ensure tab | `ensureSheetTab(tabName)` | Creates tab if it doesn't exist |

### Dynamic Column Handling

When appending data, the system compares incoming data keys against existing headers. New keys are added as additional columns, and the header row is updated. This allows the form to evolve without manual sheet modifications.

### Legacy Data Migration

The `fetchResults()` function handles two result formats:
- **New format:** includes `Score` and `Session Focus` columns
- **Legacy format:** without `Score` column (defaults to 0)
- Legacy class levels (`Some Exposure` → `Intermediate`, `Hands-on User` → `Advanced`) are automatically migrated.

---

## 11. Form System

### Dynamic Question Rendering

Both survey and assessment forms fetch their questions from the API at load time. The form renders questions dynamically based on the `Question` type:

| Type | Rendering |
|---|---|
| `text` | Text input with placeholder |
| `radio` | Radio button group |
| `checkbox` | Checkbox group with multi-select |
| `select` | Dropdown select |
| `scale` | Range slider with min/max labels |

### Question Defaults

If no questions exist in Google Sheets, the system returns hardcoded defaults and seeds them to the sheet in the background.

**Survey:** 12 default questions across 5 sections
**Assessment:** 10 default questions across 3 sections

### Survey Sections

| Section | Questions |
|---|---|
| Section 1 — Familiarity | AI_Experience, Tools_Used, Usage_Context |
| Section 2 — Workflow Integration | Creative_Tasks, Work_Impact, Biggest_Friction |
| Section 3 — Attitudes & Concerns | AI_Sentiment, AI_Concerns |
| Section 4 — Knowledge Check | Prompt_Understanding, Image_AI_Understanding, AI_Client_Use |
| Section 5 — Expectations | Workshop_Value |

### Assessment Sections

| Section | Questions |
|---|---|
| Part 1 — Awareness | AI_Image_Tools, Generative_AI_Meaning, Text_AI_Tasks |
| Part 2 — Basic Prompting | Prompt_Definition, Better_Prompt, Good_Prompt_Description |
| Part 3 — Hands-on Experience | AI_Image_Prompt_Experience, AI_Work_Deliverable, AI_Output_Not_Right, AI_Tool_Tried |

### Auto-Save with localStorage

Both form pages auto-save the current form state to `localStorage` on every change. On page load, the saved draft is restored. The draft is cleared after successful submission.

Storage keys:
- Survey: `survey-draft`
- Assessment: `assessment-draft`

### Validation Rules

**Survey:**
- `Name`: required, minimum 2 characters
- All other fields: no additional validation (passthrough)

**Assessment:**
- `Name`: required, minimum 2 characters
- `Email`: required, valid email format
- `Department`: required, minimum 2 characters
- All other fields: no additional validation (passthrough)

---

## 12. Component Architecture

### Dashboard Page Structure

```
DashboardPage
├── DashboardHeader
│   ├── Title + last classified timestamp
│   └── "Run Classification" button → POST /api/classify
├── Tab: Results
│   ├── Scorecards (Beginner/Intermediate/Advanced counts + total)
│   ├── ReadinessChart (Recharts bar chart)
│   ├── EmployeeTable (sortable, filterable)
│   └── EmployeeDetail (modal)
├── Tab: Survey Insights
│   ├── SurveyInsights component
│   │   ├── Tools Used chart
│   │   ├── AI Experience distribution
│   │   ├── Biggest Friction points
│   │   ├── Creative Tasks breakdown
│   │   ├── AI Sentiment distribution
│   │   └── Custom tools list
├── Tab: Questions
│   └── ManageQuestions
│       ├── Survey questions editor
│       └── Assessment questions editor
└── Tab: Responses
    └── ResponsesViewer
        ├── Survey responses table
        └── Assessment responses table
```

### Form Page Structure

```
SurveyPage / AssessmentPage
├── Form header with icon + title
├── Section rendering (grouped questions)
│   └── Per-question rendering by type
├── Submit button
└── Success state (checkmark + message)
```

### Component List

| Component | File | Purpose |
|---|---|---|
| `DashboardHeader` | `DashboardHeader.tsx` | Top bar with title, timestamp, classify button |
| `DashboardSkeleton` | `DashboardSkeleton.tsx` | Loading skeleton for dashboard |
| `Scorecards` | `Scorecards.tsx` | Summary cards (Beginner/Intermediate/Advanced/Total) |
| `ReadinessChart` | `ReadinessChart.tsx` | Bar chart of classification distribution |
| `EmployeeTable` | `EmployeeTable.tsx` | Sortable table of all classified employees |
| `EmployeeDetail` | `EmployeeDetail.tsx` | Modal showing full rationale and scores |
| `ManageQuestions` | `ManageQuestions.tsx` | Admin editor for survey/assessment questions |
| `ResponsesViewer` | `ResponsesViewer.tsx` | Raw data viewer for survey + assessment responses |
| `SurveyInsights` | `SurveyInsights.tsx` | Analytics charts for survey data |

---

## 13. Authentication & Security

### JWT Session Management

The system uses JWT (JSON Web Tokens) for admin session management, implemented via the `jose` library.

**Flow:**

1. Admin submits credentials to `POST /api/auth/login`
2. Credentials validated against `ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars
3. On success, `createSession("admin")` is called
4. A JWT is signed with HS256 algorithm using `SESSION_SECRET`
5. The JWT is stored in an HTTP-only cookie named `session`
6. Cookie expires after 7 days

**Cookie Configuration:**

| Property | Value |
|---|---|
| Name | `session` |
| httpOnly | `true` |
| secure | `true` |
| sameSite | `lax` |
| path | `/` |
| Expiry | 7 days from creation |

**Session Verification:**

- `verifySession()` reads the cookie, decrypts the JWT, and returns `{ userId }` or `null`
- Used in all protected API routes to gate access

### Middleware Route Protection

The middleware (`src/middleware.ts`) intercepts requests and enforces auth:

- **Protected routes** (`/dashboard`): redirects to `/login` if no valid session
- **Login page** (`/login`): redirects to `/dashboard` if already authenticated
- **Other public routes** (`/`, `/survey`, `/assessment`): no restrictions
- **API routes**: excluded from middleware; auth is checked within each route handler

### Session Functions

| Function | Purpose |
|---|---|
| `encrypt(payload)` | Signs JWT with HS256, 7-day expiry |
| `decrypt(session)` | Verifies and decodes JWT |
| `createSession(userId)` | Creates JWT and sets cookie |
| `deleteSession()` | Deletes the session cookie |
| `verifySession()` | Reads cookie, decrypts JWT, returns payload or null |

---

## 14. Styling & Design System

### Tailwind CSS v4 Theme

The project uses Tailwind CSS v4 with custom theme variables defined in `src/app/globals.css`.

### Color Palette (Maroon-based)

| Token | Hex | Usage |
|---|---|---|
| `--color-maroon-50` | `#fdf5f3` | Lightest background tint |
| `--color-maroon-100` | `#fbe8e3` | Light background |
| `--color-maroon-200` | `#f5cfc6` | Light accent |
| `--color-maroon-300` | `#e9a394` | Muted accent |
| `--color-maroon-400` | `#d4695a` | Medium accent |
| `--color-maroon-500` | `#b83b2e` | Primary brand color |
| `--color-maroon-600` | `#8b2020` | Dark accent |
| `--color-maroon-700` | `#6e1818` | Darker accent |
| `--color-maroon-800` | `#521212` | Very dark accent |
| `--color-maroon-900` | `#3b0c0c` | Darkest accent |

### Surface & Typography

| Token | Value |
|---|---|
| `--color-background` | `#f8fafc` |
| `--color-foreground` | `#0f172a` |
| `--color-surface` | `#ffffff` |
| `--color-surface-elevated` | `#ffffff` |
| `--font-sans` | `var(--font-jakarta)` (Plus Jakarta Sans) |

### Animations

| Name | Duration | Description |
|---|---|---|
| `fadeIn` | 0.4s ease-out | Fade in + slide up (8px) |
| `float` | 3s ease-in-out infinite | Vertical float (-8px) loop |
| `modalIn` | — | Scale from 0.95 + fade in |
| `bounceIn` | — | Scale bounce: 0.3 → 1.08 → 0.95 → 1 |

### PostCSS Configuration

Uses `@tailwindcss/postcss` plugin for Tailwind CSS v4 processing.

---

## 15. Environment Variables Reference

| Variable | Required | Description | Example |
|---|---|---|---|
| `ADMIN_USERNAME` | Yes | Username for admin dashboard login | `admin` |
| `ADMIN_PASSWORD` | Yes | Password for admin dashboard login | `change-me` |
| `SESSION_SECRET` | Yes | Secret key for JWT signing (HS256) | Generate with `openssl rand -hex 32` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Yes | Google Cloud service account email | `svc@project.iam.gserviceaccount.com` |
| `GOOGLE_PRIVATE_KEY` | Yes | Private key from service account JSON (include `\n` literals) | `"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"` |
| `GOOGLE_SPREADSHEET_ID` | Yes | ID of the Google Spreadsheet | From URL: `docs.google.com/spreadsheets/d/{THIS_PART}/edit` |
| `OPENAI_API_KEY` | No* | OpenAI API key (only needed for OpenAI classifier) | `sk-...` |

\* `OPENAI_API_KEY` is only required if using the OpenAI classifier instead of the deterministic one. The current configuration uses the deterministic classifier by default.

### Generating SESSION_SECRET

```bash
openssl rand -hex 32
```

### Google Service Account Key

1. Go to Google Cloud Console → IAM & Admin → Service Accounts
2. Create or select a service account
3. Keys → Add Key → JSON → Download
4. The email is the `client_email` field
5. The private key is the `private_key` field (copy including the `\n` characters)

---

*End of Documentation*
