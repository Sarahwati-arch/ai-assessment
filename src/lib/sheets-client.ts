import { SignJWT, importPKCS8 } from "jose";

const SHEETS_BASE = "https://sheets.googleapis.com/v4/spreadsheets";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/spreadsheets";

interface CachedToken {
  token: string;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;
let inFlight: Promise<string> | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }
  if (inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
      const rawKey = process.env.GOOGLE_PRIVATE_KEY;
      if (!email || !rawKey) {
        throw new Error("Missing GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_PRIVATE_KEY");
      }

      const pem = rawKey.replace(/\\n/g, "\n");
      const privateKey = await importPKCS8(pem, "RS256");

      const now = Math.floor(Date.now() / 1000);
      const assertion = await new SignJWT({ scope: SCOPE })
        .setProtectedHeader({ alg: "RS256", typ: "JWT" })
        .setIssuer(email)
        .setSubject(email)
        .setAudience(TOKEN_ENDPOINT)
        .setIssuedAt(now)
        .setExpirationTime(now + 3600)
        .sign(privateKey);

      const res = await fetch(TOKEN_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion,
        }),
      });

      if (!res.ok) {
        throw new Error(`Token exchange failed: ${res.status} ${await res.text()}`);
      }

      const data = (await res.json()) as { access_token: string; expires_in: number };
      cachedToken = {
        token: data.access_token,
        expiresAt: Date.now() + data.expires_in * 1000,
      };
      return data.access_token;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

async function sheetsFetch(
  path: string,
  init: RequestInit = {},
  allow404 = false
): Promise<Response> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${SHEETS_BASE}${path}`, { ...init, headers });
  if (!res.ok && !(allow404 && res.status === 404)) {
    throw new Error(
      `Sheets API ${init.method || "GET"} ${path} failed: ${res.status} ${await res.text()}`
    );
  }
  return res;
}

const enc = (s: string) => encodeURIComponent(s);

export async function valuesGet(
  spreadsheetId: string,
  range: string
): Promise<{ values?: string[][] }> {
  const res = await sheetsFetch(`/${spreadsheetId}/values/${enc(range)}`, { method: "GET" }, true);
  if (res.status === 404) {
    const err: Error & { code?: number } = new Error("Range not found");
    err.code = 404;
    throw err;
  }
  return (await res.json()) as { values?: string[][] };
}

export async function valuesUpdate(
  spreadsheetId: string,
  range: string,
  values: string[][],
  valueInputOption: "RAW" | "USER_ENTERED" = "RAW"
): Promise<void> {
  await sheetsFetch(
    `/${spreadsheetId}/values/${enc(range)}?valueInputOption=${valueInputOption}`,
    { method: "PUT", body: JSON.stringify({ values }) }
  );
}

export async function valuesAppend(
  spreadsheetId: string,
  range: string,
  values: string[][],
  valueInputOption: "RAW" | "USER_ENTERED" = "RAW",
  insertDataOption: "INSERT_ROWS" | "OVERWRITE" = "INSERT_ROWS"
): Promise<void> {
  await sheetsFetch(
    `/${spreadsheetId}/values/${enc(range)}:append?valueInputOption=${valueInputOption}&insertDataOption=${insertDataOption}`,
    { method: "POST", body: JSON.stringify({ values }) }
  );
}

export async function valuesClear(spreadsheetId: string, range: string): Promise<void> {
  await sheetsFetch(`/${spreadsheetId}/values/${enc(range)}:clear`, {
    method: "POST",
    body: "{}",
  });
}

export interface SpreadsheetMetadata {
  sheets?: Array<{ properties?: { title?: string } }>;
}

export async function spreadsheetsGet(
  spreadsheetId: string,
  fields?: string
): Promise<SpreadsheetMetadata> {
  const query = fields ? `?fields=${enc(fields)}` : "";
  const res = await sheetsFetch(`/${spreadsheetId}${query}`, { method: "GET" });
  return (await res.json()) as SpreadsheetMetadata;
}

export async function spreadsheetsBatchUpdate(
  spreadsheetId: string,
  requests: object[]
): Promise<void> {
  await sheetsFetch(`/${spreadsheetId}:batchUpdate`, {
    method: "POST",
    body: JSON.stringify({ requests }),
  });
}
