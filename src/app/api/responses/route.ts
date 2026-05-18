import { NextResponse } from "next/server";
import { fetchSheetData } from "@/lib/google-sheets";
import { verifySession } from "@/lib/session";
import type { SheetRow } from "@/lib/types";

export async function GET() {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [survey, assessment]: [SheetRow[], SheetRow[]] = await Promise.all([
      fetchSheetData("Survey"),
      fetchSheetData("Assessment"),
    ]);

    return NextResponse.json({ survey, assessment });
  } catch (error) {
    console.error("Fetch responses error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch responses";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
