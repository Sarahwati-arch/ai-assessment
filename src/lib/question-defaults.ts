import type { Question } from "./types";

export const DEFAULT_SURVEY_FIELDS: Question[] = [
  {
    key: "AI_Experience",
    label: "How would you describe your current experience with generative AI tools?",
    type: "radio",
    options: [
      "Never used one",
      "Tried a few times out of curiosity",
      "Use occasionally for personal or work tasks",
      "Use regularly as part of my workflow",
    ],
  },
  {
    key: "Tools_Used",
    label: "Which of these tools have you used?",
    type: "checkbox",
    options: [
      "ChatGPT / Claude / Gemini (text)",
      "Midjourney / Firefly / Stable Diffusion / DALL-E (image)",
      "Sora / Runway / Kling (video)",
      "ElevenLabs / Suno (audio)",
      "None of the above",
    ],
    hasOther: true,
  },
  {
    key: "Usage_Context",
    label: "In what context have you used Gen AI tools?",
    type: "radio",
    options: [
      "Personal use only",
      "Occasionally for work tasks",
      "Regularly for work tasks",
      "I haven't used any",
    ],
    hasOther: true,
  },
  {
    key: "Creative_Tasks",
    label: "Which creative tasks have you tried using AI for?",
    type: "checkbox",
    options: [
      "Concept ideation / brainstorming",
      "Moodboards or visual references",
      "Image generation or editing",
      "Copywriting or presentation decks",
      "Client presentations or pitches",
      "None",
    ],
    hasOther: true,
  },
  {
    key: "Work_Impact",
    label: "How much has Gen AI changed how you currently work?",
    type: "radio",
    options: [
      "Not at all",
      "Slightly — I've experimented but don't rely on it",
      "Moderately — it saves me time on some tasks",
      "Significantly — it's part of my regular process",
    ],
    hasOther: true,
  },
  {
    key: "Biggest_Friction",
    label: "What's your biggest friction point when using AI tools?",
    type: "radio",
    options: [
      "Outputs don't match creative quality standards",
      "I don't know where to start or what to prompt",
      "Concerns about copyright or client approval",
      "No time to learn new tools",
      "I don't feel friction — I'm comfortable with them",
    ],
    hasOther: true,
  },
  {
    key: "AI_Sentiment",
    label: "How do you personally feel about Gen AI in creative work?",
    type: "radio",
    options: [
      "Excited — it's a creative opportunity",
      "Cautiously optimistic — still figuring it out",
      "Skeptical — I have doubts about quality or ethics",
      "Resistant — I prefer working without it",
    ],
    hasOther: true,
  },
  {
    key: "AI_Concerns",
    label: "What concerns you most about AI in your field?",
    type: "radio",
    options: [
      "Job displacement",
      "Loss of creative authenticity",
      "Client or legal issues (copyright, IP)",
      "Over-reliance reducing skills",
      "Nothing major concerns me",
    ],
    hasOther: true,
  },
  {
    key: "Prompt_Understanding",
    label: "What does 'prompt engineering' mean to you?",
    type: "radio",
    options: [
      "I have no idea",
      "I've heard the term but can't define it",
      "Writing instructions to guide AI output",
      "An advanced technical skill I already use",
    ],
    hasOther: true,
  },
  {
    key: "Image_AI_Understanding",
    label: "Which statement best reflects your understanding of how image AI works?",
    type: "radio",
    options: [
      "It searches the internet for images and edits them",
      "It generates new images based on patterns learned from training data",
      "It traces or remixes existing artwork",
      "I'm not sure",
    ],
    hasOther: true,
  },
  {
    key: "AI_Client_Use",
    label: "Have you ever adapted an AI output for a real client deliverable?",
    type: "radio",
    options: [
      "Yes, and the client knew",
      "Yes, but I didn't disclose it",
      "No, but I'd consider it",
      "No, and I wouldn't",
    ],
    hasOther: true,
  },
  {
    key: "Workshop_Value",
    label: "What would make this workshop most valuable to you?",
    type: "radio",
    options: [
      "A practical demo of tools I can start using immediately",
      "Understanding where AI fits in our creative process",
      "A framework for deciding when to use AI vs. not",
      "Discussion about ethics, quality, and client transparency",
    ],
    hasOther: true,
  },
];

export const SURVEY_SECTIONS = [
  { title: "Section 1 — Familiarity", keys: ["AI_Experience", "Tools_Used", "Usage_Context"] },
  { title: "Section 2 — Workflow Integration", keys: ["Creative_Tasks", "Work_Impact", "Biggest_Friction"] },
  { title: "Section 3 — Attitudes & Concerns", keys: ["AI_Sentiment", "AI_Concerns"] },
  { title: "Section 4 — Knowledge Check", keys: ["Prompt_Understanding", "Image_AI_Understanding", "AI_Client_Use"] },
  { title: "Section 5 — Expectations", keys: ["Workshop_Value"] },
];

export const ASSESSMENT_SECTIONS = [
  { title: "Part 1 — Awareness", keys: ["AI_Image_Tools", "Generative_AI_Meaning", "Text_AI_Tasks"] },
  { title: "Part 2 — Basic Prompting", keys: ["Prompt_Definition", "Better_Prompt", "Good_Prompt_Description"] },
  { title: "Part 3 — Hands-on Experience", keys: ["AI_Image_Prompt_Experience", "AI_Work_Deliverable", "AI_Output_Not_Right", "AI_Tool_Tried"] },
];

export const DEFAULT_ASSESSMENT_FIELDS: Question[] = [
  // PART 1 — Awareness
  {
    key: "AI_Image_Tools",
    label: "Which of these are AI tools that can generate images?",
    type: "checkbox",
    options: [
      "Photoshop (traditional, no AI)",
      "Midjourney",
      "Figma",
      "DALL-E",
      "I don't know any of these",
    ],
  },
  {
    key: "Generative_AI_Meaning",
    label: "What does 'generative AI' mean to you?",
    type: "radio",
    options: [
      "AI that organizes or sorts existing content",
      "AI that creates new content (text, images, video) based on a prompt",
      "AI that detects errors in your work",
      "I'm not sure",
    ],
  },
  {
    key: "Text_AI_Tasks",
    label: "Which of these tasks can a text AI like ChatGPT or Claude help with?",
    type: "checkbox",
    options: [
      "Writing headlines or copy",
      "Generating final print-ready artwork",
      "Brainstorming campaign concepts",
      "Editing photos",
      "I'm not sure",
    ],
  },
  // PART 2 — Basic Prompting
  {
    key: "Prompt_Definition",
    label: "What is a 'prompt' in the context of AI tools?",
    type: "radio",
    options: [
      "A reminder notification",
      "The instruction or description you type to tell the AI what to create",
      "A preset template inside the tool",
      "A keyboard shortcut",
    ],
  },
  {
    key: "Better_Prompt",
    label: "You want an AI to generate an image of a coffee shop. Which version would likely give a better result?",
    type: "radio",
    options: [
      '"coffee shop"',
      '"a cozy independent coffee shop in the morning, warm light, wooden interior, film photography style"',
      '"nice place to drink coffee"',
      "They would all give the same result",
    ],
  },
  {
    key: "Good_Prompt_Description",
    label: "Describe in 1-2 sentences what you think makes a good prompt for an AI image tool.",
    type: "text",
    placeholder: "Describe what makes a good prompt...",
  },
  // PART 3 — Hands-on Experience
  {
    key: "AI_Image_Prompt_Experience",
    label: "Have you ever typed a prompt into an AI image tool (Midjourney, Firefly, DALL-E, etc.)?",
    type: "radio",
    options: [
      "No, never",
      "Yes, once or a few times out of curiosity",
      "Yes, regularly for personal projects",
      "Yes, regularly for work or client projects",
    ],
  },
  {
    key: "AI_Work_Deliverable",
    label: "Have you ever used AI-generated output (image, text, or video) as part of a real work deliverable?",
    type: "radio",
    options: [
      "No",
      "Yes, but I modified it heavily before using it",
      "Yes, mostly as-is with minor edits",
      "Yes, it's a normal part of how I work now",
    ],
  },
  {
    key: "AI_Output_Not_Right",
    label: "If an AI image output doesn't look right, what would you do?",
    type: "radio",
    options: [
      "Give up and do it manually",
      "Try a different tool",
      "Adjust or rewrite the prompt and try again",
      "I haven't been in this situation",
    ],
  },
  {
    key: "AI_Tool_Tried",
    label: "Name one AI tool you've tried and describe in one sentence what you used it for. If you haven't tried any, write 'none.'",
    type: "text",
    placeholder: "Tool name and what you used it for...",
  },
];
