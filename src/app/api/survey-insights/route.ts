import { NextResponse } from "next/server";
import { fetchSheetData } from "@/lib/google-sheets";
import { verifySession } from "@/lib/session";

// Revalidate every 60 seconds (caching strategy)
export const revalidate = 60;

const OFFICIAL_TOOLS = [
  "ChatGPT / Claude / Gemini (text)",
  "Midjourney / Firefly / Stable Diffusion / DALL-E (image)",
  "Sora / Runway / Kling (video)",
  "ElevenLabs / Suno (audio)",
  "None of the above"
];

const OFFICIAL_TASKS = [
  "Concept ideation / brainstorming",
  "Moodboards or visual references",
  "Image generation or editing",
  "Copywriting or presentation decks",
  "Client presentations or pitches",
  "None"
];

function normalizeCustomName(name: string): string {
  const clean = name.trim();
  if (!clean) return "";
  const lower = clean.toLowerCase();
  
  // Map typical naming variants to beautiful canonical versions
  if (lower === "chatgpt" || lower === "chat gpt" || lower.includes("chatgpt")) return "ChatGPT";
  if (lower === "claude" || lower.includes("claude")) return "Claude";
  if (lower === "gemini" || lower.includes("gemini")) return "Gemini";
  if (lower === "midjourney" || lower === "mid-journey" || lower.includes("midjourney")) return "Midjourney";
  if (lower === "photoshop" || lower.includes("photoshop")) return "Adobe Photoshop";
  if (lower === "firefly" || lower.includes("firefly")) return "Adobe Firefly";
  if (lower === "stable diffusion" || lower.includes("stable diffusion")) return "Stable Diffusion";
  if (lower === "dall-e" || lower === "dalle" || lower.includes("dall-e")) return "DALL-E";
  if (lower === "elevenlabs" || lower === "eleven labs" || lower.includes("elevenlabs")) return "ElevenLabs";
  if (lower === "suno" || lower.includes("suno")) return "Suno";
  if (lower === "sora" || lower.includes("sora")) return "Sora";
  if (lower === "runway" || lower.includes("runway")) return "Runway";
  if (lower === "kling" || lower.includes("kling")) return "Kling";
  if (lower === "canva" || lower.includes("canva")) return "Canva";
  if (lower === "figma" || lower.includes("figma")) return "Figma";
  
  // Default to Title Case
  return clean.split(/\s+/).map(word => {
    if (!word) return "";
    return word[0].toUpperCase() + word.substring(1).toLowerCase();
  }).join(" ");
}

export async function GET() {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const survey = await fetchSheetData("Survey");

    if (survey.length === 0) {
      return NextResponse.json({
        totalRespondents: 0,
        toolsUsed: {},
        biggestFriction: {},
        creativeTasks: {},
        aiSentiment: {},
        aiExperience: {},
        othersList: [],
        customTools: {},
      });
    }

    const totalRespondents = survey.length;

    // Aggregations
    const toolsUsed: Record<string, number> = {};
    const biggestFriction: Record<string, number> = {};
    const creativeTasks: Record<string, number> = {};
    const aiSentiment: Record<string, number> = {};
    const aiExperience: Record<string, number> = {};
    const customTools: Record<string, number> = {};
    const othersList: string[] = [];

    // Pre-populate toolsUsed and creativeTasks with official options (zero counts)
    OFFICIAL_TOOLS.forEach(t => { toolsUsed[t] = 0; });
    OFFICIAL_TASKS.forEach(t => { creativeTasks[t] = 0; });

    survey.forEach((row) => {
      // 1. Process Tools Used (Checkbox)
      const tools = (row["Tools_Used"] || "").split(",").map((s) => s.trim()).filter(Boolean);
      tools.forEach((t) => {
        // Case-insensitive mapping for official options
        const match = OFFICIAL_TOOLS.find(opt => opt.toLowerCase() === t.toLowerCase());
        if (match) {
          toolsUsed[match] = (toolsUsed[match] || 0) + 1;
        } else if (t.toLowerCase().startsWith("other:") || t.toLowerCase() === "other") {
          toolsUsed["Other"] = (toolsUsed["Other"] || 0) + 1;
          if (t.toLowerCase().startsWith("other:")) {
            const customToolRaw = t.substring(6).trim();
            const normalized = normalizeCustomName(customToolRaw);
            if (normalized) {
              othersList.push(normalized);
              customTools[normalized] = (customTools[normalized] || 0) + 1;
            }
          }
        } else {
          // Fallback - treat unmatched tools as other
          const normalized = normalizeCustomName(t);
          if (normalized) {
            othersList.push(normalized);
            customTools[normalized] = (customTools[normalized] || 0) + 1;
            toolsUsed["Other"] = (toolsUsed["Other"] || 0) + 1;
          }
        }
      });

      // 2. Process Creative Tasks (Checkbox)
      const tasks = (row["Creative_Tasks"] || "").split(",").map((s) => s.trim()).filter(Boolean);
      tasks.forEach((t) => {
        const match = OFFICIAL_TASKS.find(opt => opt.toLowerCase() === t.toLowerCase());
        if (match) {
          creativeTasks[match] = (creativeTasks[match] || 0) + 1;
        } else if (t.toLowerCase().startsWith("other:") || t.toLowerCase() === "other") {
          creativeTasks["Other"] = (creativeTasks["Other"] || 0) + 1;
          if (t.toLowerCase().startsWith("other:")) {
            const customTaskRaw = t.substring(6).trim();
            const normalized = normalizeCustomName(customTaskRaw);
            if (normalized) {
              othersList.push(normalized);
            }
          }
        } else {
          const normalized = normalizeCustomName(t);
          if (normalized) {
            othersList.push(normalized);
            creativeTasks["Other"] = (creativeTasks["Other"] || 0) + 1;
          }
        }
      });

      // 3. Process Biggest Friction (Radio / Single Select)
      let friction = row["Biggest_Friction"] || "Unanswered";
      if (friction.toLowerCase().startsWith("other:")) {
        const customFriction = friction.substring(6).trim();
        if (customFriction) othersList.push(customFriction);
        friction = "Other";
      }
      biggestFriction[friction] = (biggestFriction[friction] || 0) + 1;

      // 4. Process AI Sentiment (Radio / Single Select)
      let sentiment = row["AI_Sentiment"] || "Unanswered";
      if (sentiment.toLowerCase().startsWith("other:")) {
        const customSentiment = sentiment.substring(6).trim();
        if (customSentiment) othersList.push(customSentiment);
        sentiment = "Other";
      }
      aiSentiment[sentiment] = (aiSentiment[sentiment] || 0) + 1;

      // 5. Process AI Experience (Radio / Single Select)
      const experience = row["AI_Experience"] || "Unanswered";
      aiExperience[experience] = (aiExperience[experience] || 0) + 1;
    });

    return NextResponse.json({
      totalRespondents,
      toolsUsed,
      biggestFriction,
      creativeTasks,
      aiSentiment,
      aiExperience,
      othersList: Array.from(new Set(othersList.filter(Boolean))),
      customTools,
    });
  } catch (error) {
    console.error("Survey Insights error:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch survey insights";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
