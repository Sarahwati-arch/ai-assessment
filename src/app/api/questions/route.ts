import { NextRequest, NextResponse } from "next/server";
import { fetchQuestions, updateQuestions, ensureSheetTab } from "@/lib/google-sheets";
import { verifySession } from "@/lib/session";
import { DEFAULT_SURVEY_FIELDS, DEFAULT_ASSESSMENT_FIELDS } from "@/lib/question-defaults";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // "survey" or "assessment"

  if (!type || !["survey", "assessment"].includes(type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  const tabName = type === "survey" ? "SurveyQuestions" : "AssessmentQuestions";
  
  try {
    let questions = await fetchQuestions(tabName);
    
    // If no questions found in sheet, return defaults and seed them to the sheet
    if (questions.length === 0) {
      const defaults = type === "survey" ? DEFAULT_SURVEY_FIELDS : DEFAULT_ASSESSMENT_FIELDS;
      questions = defaults;

      // Fire-and-forget: seed defaults to sheet
      ensureSheetTab(tabName)
        .then(() => updateQuestions(tabName, defaults))
        .catch((err) => console.error(`Failed to seed defaults:`, err.message));
    }
    
    return NextResponse.json(questions);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // Check auth
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  if (!type || !["survey", "assessment"].includes(type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  try {
    const questions = await req.json();
    const tabName = type === "survey" ? "SurveyQuestions" : "AssessmentQuestions";
    await updateQuestions(tabName, questions);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
