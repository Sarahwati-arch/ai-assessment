import { google } from "googleapis";
import type { sheets_v4 } from "googleapis";
import type { SheetRow, ClassificationResult, ClassLevel, Question } from "./types";

// ============================================================
// Auth & Client
// ============================================================

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;

function getAuth() {
  return new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

let sheetsInstance: sheets_v4.Sheets | null = null;

async function getSheetClient(): Promise<sheets_v4.Sheets> {
  if (!sheetsInstance) {
    const auth = getAuth();
    sheetsInstance = google.sheets({ version: "v4", auth });
  }
  return sheetsInstance;
}

// ============================================================
// Ensure a tab exists in the spreadsheet
// ============================================================

export async function ensureSheetTab(tabName: string): Promise<boolean> {
  const sheets = await getSheetClient();

  const meta = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
    fields: "sheets.properties.title",
  });

  const exists = meta.data.sheets?.some(
    (s) => s.properties?.title === tabName
  );

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: { title: tabName },
            },
          },
        ],
      },
    });
    return true;
  }

  return false;
}

// ============================================================
// Read from any tab → SheetRow[]
// ============================================================

export async function fetchSheetData(tabName: string): Promise<SheetRow[]> {
  const sheets = await getSheetClient();

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${tabName}`,
  });

  const rows = response.data.values;
  if (!rows || rows.length < 2) return [];

  // First row = headers
  const headers = rows[0].map((h: string) => h.trim());

  return rows.slice(1).map((row: string[]) => {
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

export async function writeResults(
  results: ClassificationResult[]
): Promise<void> {
  const sheets = await getSheetClient();
  const timestamp = new Date().toISOString();

  const headerRow = RESULTS_HEADERS;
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

  // Clear existing data then write new
  await sheets.spreadsheets.values.clear({
    spreadsheetId: SPREADSHEET_ID,
    range: "Results",
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: "Results!A1",
    valueInputOption: "RAW",
    requestBody: {
      values: [headerRow, ...dataRows],
    },
  });
}

// ============================================================
// Read cached results from "Results" tab
// ============================================================

/** Map old tier names to current names for backward compatibility */
function migrateLevel(raw: string): ClassLevel {
  const trimmed = raw.trim();
  if (trimmed === "Intermediate") return "Some Exposure";
  if (trimmed === "Advanced") return "Hands-on User";
  if (trimmed === "Beginner" || trimmed === "Some Exposure" || trimmed === "Hands-on User") {
    return trimmed;
  }
  return "Beginner";
}

export async function fetchResults(): Promise<{
  results: ClassificationResult[];
  lastClassified: string | null;
}> {
  try {
    const sheets = await getSheetClient();

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Results",
    });

    const rows = response.data.values;
    if (!rows || rows.length < 2) {
      return { results: [], lastClassified: null };
    }

    // Detect column layout by checking header row
    const headers = rows[0].map((h: string) => h.trim());
    const hasScoreCol = headers.includes("Score");

    // Skip header row
    const results: ClassificationResult[] = rows.slice(1).map((row: string[]) => {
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
      } else {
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
      }
    });

    // Last classified timestamp is in the last column of the first data row
    const lastClassified = rows[1]?.[rows[0].length - 1] || null;

    return { results, lastClassified };
  } catch (error: any) {
    if (error?.code === 404) {
      console.warn("Results tab not found in spreadsheet — returning empty results.");
      return { results: [], lastClassified: null };
    }
    throw error;
  }
}

// ============================================================
// Append data to any tab (Survey/Assessment)
// ============================================================

export async function appendSheetData(
  tabName: string,
  data: Record<string, string>
): Promise<void> {
  const sheets = await getSheetClient();

  // 1. Get existing headers
  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${tabName}!1:1`,
  });

  let headers = (headerResponse.data.values?.[0] || []).map((h: string) =>
    h.trim()
  );

  // 2. Check for new headers
  const newKeys = Object.keys(data).filter((key) => !headers.includes(key));

  if (newKeys.length > 0) {
    // Add new headers to the end of the first row
    const updatedHeaders = [...headers, ...newKeys];
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${tabName}!1:1`,
      valueInputOption: "RAW",
      requestBody: {
        values: [updatedHeaders],
      },
    });
    headers = updatedHeaders;
  }

  // 3. Prepare the row based on header order
  const row = headers.map((header) => data[header] || "");

  // 4. Append the row
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${tabName}!A1`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [row],
    },
  });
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
    const sheets = await getSheetClient();
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${tabName}`,
    });

    const rows = response.data.values;
    if (!rows || rows.length < 2) return [];

    const headers = rows[0].map((h: string) => h.trim());
    const keyIdx = headers.indexOf("Key");
    const labelIdx = headers.indexOf("Label");
    const typeIdx = headers.indexOf("Type");
    const optionsIdx = headers.indexOf("Options");
    const otherIdx = headers.indexOf("HasOther");
    const placeholderIdx = headers.indexOf("Placeholder");
    const minIdx = headers.indexOf("Min");
    const maxIdx = headers.indexOf("Max");
    const minLabelIdx = headers.indexOf("MinLabel");
    const maxLabelIdx = headers.indexOf("MaxLabel");

    return rows.slice(1).map((row: any[]) => ({
      key: row[keyIdx] || "",
      label: row[labelIdx] || "",
      type: (row[typeIdx] as any) || "text",
      options: row[optionsIdx] ? row[optionsIdx].split("|").map((o: string) => o.trim()) : undefined,
      hasOther: row[otherIdx]?.toUpperCase() === "TRUE",
      placeholder: row[placeholderIdx] || undefined,
      min: row[minIdx] ? parseInt(row[minIdx]) : undefined,
      max: row[maxIdx] ? parseInt(row[maxIdx]) : undefined,
      minLabel: row[minLabelIdx] || undefined,
      maxLabel: row[maxLabelIdx] || undefined,
    }));
  } catch (error: any) {
    if (error?.code === 404) {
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
  const sheets = await getSheetClient();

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

  // Clear and update
  await sheets.spreadsheets.values.clear({
    spreadsheetId: SPREADSHEET_ID,
    range: `${tabName}`,
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${tabName}!A1`,
    valueInputOption: "RAW",
    requestBody: {
      values: [QUESTION_HEADERS, ...dataRows],
    },
  });
}
