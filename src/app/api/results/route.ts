import { NextResponse } from "next/server";
import { fetchResults } from "@/lib/google-sheets";
import { verifySession } from "@/lib/session";
import type { DashboardData } from "@/lib/types";

export async function GET() {
  // Check auth
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { results, lastClassified } = await fetchResults();

    const data: DashboardData = {
      results,
      lastClassified,
      totalEmployees: results.length,
      classDistribution: {
        Beginner: results.filter((r) => r.level === "Beginner").length,
        "Some Exposure": results.filter((r) => r.level === "Some Exposure").length,
        "Hands-on User": results.filter((r) => r.level === "Hands-on User").length,
      },
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error("Fetch results error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch results";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
