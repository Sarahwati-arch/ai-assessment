import {
  valuesGet,
  valuesUpdate,
  valuesAppend,
  valuesClear,
  spreadsheetsGet,
  spreadsheetsBatchUpdate,
} from "./sheets-client";
import type { SheetRow, ClassificationResult, ClassLevel, Question } from "./types";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;

// ============================================================
// Ensure a tab exists in the spreadsheet (create if missing)
// ============================================================

export async function ensureSheetTab(tabName: string): Promise<boolean> {
  const meta = await spreadsheetsGet(SPREADSHEET_ID, "sheets.properties.title");

  const exists = meta.sheets?.some((s) => s.properties?.title === tabName);

  if (!exists) {
    await spreadsheetsBatchUpdate(SPREADSHEET_ID, [
      {
        addSheet: {
          properties: { title: tabName },
        },
      },
    ]);
    return true;
  }

  return false;
}

// ============================================================
// Read from any tab → SheetRow[]
// ============================================================

export async function fetchSheetData(tabName: string): Promise<SheetRow[]> {
  const { values } = await valuesGet(SPREADSHEET_ID, tabName);
  if (!values || values.length < 2) return [];

  const headers = values[0].map((h: string) => h.trim());

  return values.slice(1).map((row: string[]) => {
    const record: Record<string, string> = {};
    headers.forEach((header, i) => {
      record[header] = (row[i] || "").trim();
    });

    return {
      name: record["Name"] || record["Nama"] || "",
      email: record["Email"] || "",
      department: record["Department"] || record["Departemen"] || "",
      ...record,
    } as SheetRow;
  });
}

// ============================================================
// Write classification results to "Results" tab
// ============================================================

const RESULTS_HEADERS = [
  "Name",
  "Email",
  "Department",
  "Level",
  "Score",
  "Session Focus",
  "Key Strength",
  "Recommended Focus",
  "Rationale",
  "Confidence",
  "Classified At",
];

export async function writeResults(results: ClassificationResult[]): Promise<void> {
  const timestamp = new Date().toISOString();

  const dataRows = results.map((r) => [
    r.name,
    r.email,
    r.department,
    r.level,
    String(r.score),
    r.sessionFocus,
    r.keyStrength,
    r.recommendedFocus,
    r.rationale,
    String(r.confidence),
    timestamp,
  ]);

  await valuesClear(SPREADSHEET_ID, "Results");
  await valuesUpdate(SPREADSHEET_ID, "Results!A1", [RESULTS_HEADERS, ...dataRows]);
}

// ============================================================
// Migrate legacy class levels to current values
// ============================================================

function migrateLevel(raw: string): ClassLevel {
  const trimmed = raw.trim();
  if (trimmed === "Intermediate") return "Some Exposure";
  if (trimmed === "Advanced") return "Hands-on User";
  if (
    trimmed === "Beginner" ||
    trimmed === "Some Exposure" ||
    trimmed === "Hands-on User"
  ) {
    return trimmed;
  }
  return "Beginner";
}

// ============================================================
// Read cached results from "Results" tab (handles both new + legacy layout)
// ============================================================

export async function fetchResults(): Promise<{
  results: ClassificationResult[];
  lastClassified: string | null;
}> {
  try {
    const { values } = await valuesGet(SPREADSHEET_ID, "Results");
    if (!values || values.length < 2) {
      return { results: [], lastClassified: null };
    }

    const headers = values[0].map((h: string) => h.trim());
    const hasScoreCol = headers.includes("Score");

    const results: ClassificationResult[] = values.slice(1).map((row: string[]) => {
      if (hasScoreCol) {
        // New layout: Name, Email, Department, Level, Score, Session Focus, Key Strength, Recommended Focus, Rationale, Confidence, Classified At
        return {
          name: row[0] || "",
          email: row[1] || "",
          department: row[2] || "",
          level: migrateLevel(row[3] || "Beginner"),
          score: parseFloat(row[4]) || 0,
          sessionFocus: row[5] || "",
          keyStrength: row[6] || "",
          recommendedFocus: row[7] || "",
          rationale: row[8] || "",
          confidence: parseFloat(row[9]) || 0,
        };
      }
      // Old layout: Name, Email, Department, Level, Key Strength, Recommended Focus, Rationale, Confidence, Classified At
      return {
        name: row[0] || "",
        email: row[1] || "",
        department: row[2] || "",
        level: migrateLevel(row[3] || "Beginner"),
        score: 0,
        sessionFocus: "",
        keyStrength: row[4] || "",
        recommendedFocus: row[5] || "",
        rationale: row[6] || "",
        confidence: parseFloat(row[7]) || 0,
      };
    });

    // Timestamp is the last column of the first data row
    const lastClassified = values[1]?.[values[0].length - 1] || null;

    return { results, lastClassified };
  } catch (error: unknown) {
    if ((error as { code?: number })?.code === 404) {
      console.warn("Results tab not found in spreadsheet — returning empty results.");
      return { results: [], lastClassified: null };
    }
    throw error;
  }
}

// ============================================================
// Append data to any tab (Survey/Assessment) — dynamic headers
// ============================================================

export async function appendSheetData(
  tabName: string,
  data: Record<string, string>
): Promise<void> {
  const { values: headerValues } = await valuesGet(SPREADSHEET_ID, `${tabName}!1:1`);
  let headers = (headerValues?.[0] || []).map((h: string) => h.trim());

  const newKeys = Object.keys(data).filter((key) => !headers.includes(key));
  if (newKeys.length > 0) {
    const updatedHeaders = [...headers, ...newKeys];
    await valuesUpdate(SPREADSHEET_ID, `${tabName}!1:1`, [updatedHeaders]);
    headers = updatedHeaders;
  }

  const row = headers.map((header) => data[header] || "");
  await valuesAppend(SPREADSHEET_ID, `${tabName}!A1`, [row]);
}

// ============================================================
// Questions Management
// ============================================================

const QUESTION_HEADERS = [
  "Key",
  "Label",
  "Type",
  "Options",
  "HasOther",
  "Placeholder",
  "Min",
  "Max",
  "MinLabel",
  "MaxLabel",
];

export async function fetchQuestions(tabName: string): Promise<Question[]> {
  try {
    const { values } = await valuesGet(SPREADSHEET_ID, tabName);
    if (!values || values.length < 2) return [];

    const headers = values[0].map((h: string) => h.trim());
    const idx = (k: string) => headers.indexOf(k);

    return values.slice(1).map((row: string[]) => ({
      key: row[idx("Key")] || "",
      label: row[idx("Label")] || "",
      type: (row[idx("Type")] as Question["type"]) || "text",
      options: row[idx("Options")]
        ? row[idx("Options")].split("|").map((o: string) => o.trim())
        : undefined,
      hasOther: row[idx("HasOther")]?.toUpperCase() === "TRUE",
      placeholder: row[idx("Placeholder")] || undefined,
      min: row[idx("Min")] ? parseInt(row[idx("Min")]) : undefined,
      max: row[idx("Max")] ? parseInt(row[idx("Max")]) : undefined,
      minLabel: row[idx("MinLabel")] || undefined,
      maxLabel: row[idx("MaxLabel")] || undefined,
    }));
  } catch (error: unknown) {
    if ((error as { code?: number })?.code === 404) {
      return [];
    }
    throw error;
  }
}

export async function updateQuestions(
  tabName: string,
  questions: Question[]
): Promise<void> {
  await ensureSheetTab(tabName);

  const dataRows = questions.map((q) => [
    q.key,
    q.label,
    q.type,
    q.options ? q.options.join("|") : "",
    q.hasOther ? "TRUE" : "FALSE",
    q.placeholder || "",
    q.min?.toString() || "",
    q.max?.toString() || "",
    q.minLabel || "",
    q.maxLabel || "",
  ]);

  await valuesClear(SPREADSHEET_ID, tabName);
  await valuesUpdate(SPREADSHEET_ID, `${tabName}!A1`, [QUESTION_HEADERS, ...dataRows]);
}
