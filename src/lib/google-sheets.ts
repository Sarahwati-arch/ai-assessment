import {
  valuesGet,
  valuesUpdate,
  valuesAppend,
  valuesClear,
} from "./sheets-client";
import type { SheetRow, ClassificationResult, Question } from "./types";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;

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

const RESULTS_HEADERS = [
  "Name",
  "Email",
  "Department",
  "Level",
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
    r.keyStrength,
    r.recommendedFocus,
    r.rationale,
    String(r.confidence),
    timestamp,
  ]);

  await valuesClear(SPREADSHEET_ID, "Results");
  await valuesUpdate(SPREADSHEET_ID, "Results!A1", [RESULTS_HEADERS, ...dataRows]);
}

export async function fetchResults(): Promise<{
  results: ClassificationResult[];
  lastClassified: string | null;
}> {
  try {
    const { values } = await valuesGet(SPREADSHEET_ID, "Results");
    if (!values || values.length < 2) {
      return { results: [], lastClassified: null };
    }

    const results: ClassificationResult[] = values.slice(1).map((row: string[]) => ({
      name: row[0] || "",
      email: row[1] || "",
      department: row[2] || "",
      level: (row[3] as ClassificationResult["level"]) || "Beginner",
      keyStrength: row[4] || "",
      recommendedFocus: row[5] || "",
      rationale: row[6] || "",
      confidence: parseFloat(row[7]) || 0,
    }));

    const lastClassified = values[1]?.[8] || null;
    return { results, lastClassified };
  } catch (error: unknown) {
    if ((error as { code?: number })?.code === 404) {
      console.warn("Results tab not found in spreadsheet — returning empty results.");
      return { results: [], lastClassified: null };
    }
    throw error;
  }
}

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
