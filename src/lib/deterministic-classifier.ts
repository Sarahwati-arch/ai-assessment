import type { MergedEmployee, ClassificationResult, ClassLevel } from "./types";

// ============================================================
// Scoring constants
// ============================================================

const AI_KEYWORDS = [
  "prompt", "ai", "generate", "midjourney", "dall-e", "chatgpt",
  "firefly", "stable diffusion", "image", "detail", "specific",
  "iteration", "style", "context", "creative", "output", "tool",
];

const SESSION_FOCUS: Record<ClassLevel, string> = {
  Beginner:
    "What is Gen AI \u00b7 Tool orientation \u00b7 Guided hands-on exercise with a simple brief",
  "Some Exposure":
    "Prompt structure and iteration \u00b7 Integrating AI into a real creative workflow \u00b7 Peer exercise",
  "Hands-on User":
    "Prompt refinement \u00b7 Advanced techniques \u00b7 Real brief challenge \u00b7 Ethics and client transparency",
};

// ============================================================
// Helpers
// ============================================================

function getAnswer(emp: MergedEmployee, key: string): string {
  return (
    emp.assessmentData[key]?.trim() ||
    emp.surveyData[key]?.trim() ||
    ""
  );
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k));
}

// ============================================================
// Knowledge questions (6 questions, 1 point each)
// ============================================================

function scoreKnowledge(emp: MergedEmployee): {
  points: number;
  details: string[];
} {
  let points = 0;
  const details: string[] = [];

  // Q1: AI_Image_Tools (checkbox) — must include both "Midjourney" AND "DALL-E"
  const q1 = getAnswer(emp, "AI_Image_Tools");
  const q1Lower = q1.toLowerCase();
  const hasMJ = q1Lower.includes("midjourney");
  const hasDE = q1Lower.includes("dall-e") || q1Lower.includes("dall·e") || q1Lower.includes("dalle");
  if (hasMJ && hasDE) {
    points++;
    details.push("Q1 correct");
  } else {
    details.push("Q1 incorrect");
  }

  // Q2: Generative_AI_Meaning (radio)
  const q2 = getAnswer(emp, "Generative_AI_Meaning");
  if (
    q2.includes("creates new content") &&
    q2.includes("based on a prompt")
  ) {
    points++;
    details.push("Q2 correct");
  } else {
    details.push("Q2 incorrect");
  }

  // Q3: Text_AI_Tasks (checkbox) — must include both "Writing headlines or copy" AND "Brainstorming campaign concepts"
  const q3 = getAnswer(emp, "Text_AI_Tasks");
  if (
    (q3.includes("Writing headlines") || q3.includes("headlines or copy")) &&
    (q3.includes("Brainstorming campaign") || q3.includes("campaign concepts"))
  ) {
    points++;
    details.push("Q3 correct");
  } else {
    details.push("Q3 incorrect");
  }

  // Q4: Prompt_Definition (radio)
  const q4 = getAnswer(emp, "Prompt_Definition");
  if (
    q4.includes("instruction") &&
    q4.includes("tell the AI what to create")
  ) {
    points++;
    details.push("Q4 correct");
  } else {
    details.push("Q4 incorrect");
  }

  // Q5: Better_Prompt (radio)
  const q5 = getAnswer(emp, "Better_Prompt");
  if (
    q5.includes("cozy independent coffee shop") &&
    q5.includes("warm light")
  ) {
    points++;
    details.push("Q5 correct");
  } else {
    details.push("Q5 incorrect");
  }

  // Q9: AI_Output_Not_Right (radio)
  const q9 = getAnswer(emp, "AI_Output_Not_Right");
  if (q9.includes("Adjust or rewrite the prompt") || q9.includes("rewrite the prompt and try again")) {
    points++;
    details.push("Q9 correct");
  } else {
    details.push("Q9 incorrect");
  }

  return { points, details };
}

// ============================================================
// Written answers (Q6 + Q10, up to 1 point each)
// ============================================================

function scoreWrittenAnswers(emp: MergedEmployee): {
  points: number;
  details: string[];
} {
  let points = 0;
  const details: string[] = [];

  // Q6: Good_Prompt_Description
  const q6 = getAnswer(emp, "Good_Prompt_Description");
  const q6Blank =
    !q6 || q6.toLowerCase() === "none" || q6.toLowerCase() === "n/a";
  if (q6Blank) {
    details.push("Q6 blank (0)");
  } else if (wordCount(q6) >= 8 && containsAny(q6, AI_KEYWORDS)) {
    points += 1;
    details.push("Q6 strong (1)");
  } else if (wordCount(q6) >= 4) {
    points += 0.5;
    details.push("Q6 basic (0.5)");
  } else {
    details.push("Q6 vague (0)");
  }

  // Q10: AI_Tool_Tried
  const q10 = getAnswer(emp, "AI_Tool_Tried");
  const q10Blank =
    !q10 || q10.toLowerCase() === "none" || q10.toLowerCase() === "n/a";
  if (q10Blank) {
    details.push("Q10 blank (0)");
  } else if (wordCount(q10) >= 8 && containsAny(q10, AI_KEYWORDS)) {
    points += 1;
    details.push("Q10 strong (1)");
  } else if (wordCount(q10) >= 4) {
    points += 0.5;
    details.push("Q10 basic (0.5)");
  } else {
    details.push("Q10 vague (0)");
  }

  return { points, details };
}

// ============================================================
// Experience indicators (Q7 + Q8, not scored)
// ============================================================

type ExperienceTier = "none" | "limited" | "active";

function assessExperience(emp: MergedEmployee): ExperienceTier {
  // Q7: AI_Image_Prompt_Experience
  const q7 = getAnswer(emp, "AI_Image_Prompt_Experience").toLowerCase();
  let q7Val = 0;
  if (q7.includes("regularly") && (q7.includes("work") || q7.includes("client"))) q7Val = 3;
  else if (q7.includes("regularly") && q7.includes("personal")) q7Val = 2;
  else if (q7.includes("once") || q7.includes("few times")) q7Val = 1;

  // Q8: AI_Work_Deliverable
  const q8 = getAnswer(emp, "AI_Work_Deliverable").toLowerCase();
  let q8Val = 0;
  if (q8.includes("normal part")) q8Val = 3;
  else if (q8.includes("as-is") || q8.includes("minor edits")) q8Val = 2;
  else if (q8.includes("modified") || q8.includes("heavily")) q8Val = 1;

  const combined = q7Val + q8Val;
  if (combined >= 4) return "active";
  if (combined >= 2) return "limited";
  return "none";
}

// ============================================================
// Placement logic
// ============================================================

function determinePlacement(
  knowledgeScore: number,
  writtenScore: number,
  experience: ExperienceTier,
): ClassLevel {
  const total = knowledgeScore + writtenScore; // max 8

  if (total >= 6 || (total >= 4 && experience === "active")) {
    return "Hands-on User";
  }
  if (
    total >= 2 ||
    (total >= 1 && (experience === "limited" || experience === "active"))
  ) {
    return "Some Exposure";
  }
  return "Beginner";
}

// ============================================================
// Rationale generation
// ============================================================

function buildRationale(
  level: ClassLevel,
  knowledgeScore: number,
  writtenScore: number,
  experience: ExperienceTier,
  knowledgeDetails: string[],
  writtenDetails: string[],
): string {
  const total = knowledgeScore + writtenScore;
  const correctKnowledge = knowledgeDetails.filter((d) =>
    d.includes("correct")
  ).length;

  const lines: string[] = [];
  lines.push(
    `Knowledge score: ${knowledgeScore}/6 (${correctKnowledge} of 6 questions correct).`
  );
  lines.push(`Written answer score: ${writtenScore}/2.`);
  lines.push(`Total: ${total}/8. Experience level: ${experience}.`);
  lines.push(`Placed as "${level}".`);

  return lines.join(" ");
}

// ============================================================
// Key strength and recommended focus
// ============================================================

function getKeyStrength(
  level: ClassLevel,
  knowledgeDetails: string[],
): string {
  if (level === "Hands-on User") {
    return "Strong AI awareness with practical experience integrating tools into workflows.";
  }
  if (level === "Some Exposure") {
    const correct = knowledgeDetails.filter((d) => d.includes("correct")).length;
    if (correct >= 3) return "Good conceptual understanding of AI capabilities.";
    return "Basic familiarity with AI concepts and tools.";
  }
  return "New to generative AI — ready to learn foundational concepts.";
}

function getRecommendedFocus(level: ClassLevel): string {
  if (level === "Hands-on User") {
    return "Advanced prompt engineering, workflow integration, and ethical considerations.";
  }
  if (level === "Some Exposure") {
    return "Hands-on prompting practice and integrating AI into creative tasks.";
  }
  return "Foundational AI concepts, tool orientation, and guided first exercises.";
}

// ============================================================
// Main export
// ============================================================

export function classifyEmployees(
  employees: MergedEmployee[]
): ClassificationResult[] {
  return employees.map((emp) => {
    const { points: knowledgeScore, details: knowledgeDetails } =
      scoreKnowledge(emp);
    const { points: writtenScore, details: writtenDetails } =
      scoreWrittenAnswers(emp);
    const experience = assessExperience(emp);

    const level = determinePlacement(
      knowledgeScore,
      writtenScore,
      experience,
    );

    const totalScore = knowledgeScore + writtenScore;
    const confidence = Math.min(totalScore / 8, 1);

    return {
      name: emp.name,
      email: emp.email,
      department: emp.department,
      level,
      score: totalScore,
      sessionFocus: SESSION_FOCUS[level],
      keyStrength: getKeyStrength(level, knowledgeDetails),
      recommendedFocus: getRecommendedFocus(level),
      rationale: buildRationale(
        level,
        knowledgeScore,
        writtenScore,
        experience,
        knowledgeDetails,
        writtenDetails,
      ),
      confidence,
    };
  });
}
