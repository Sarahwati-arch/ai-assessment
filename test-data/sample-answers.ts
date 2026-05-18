// =============================================================================
// SAMPLE TEST DATA — Survey & Assessment Forms
// Gunakan data ini untuk test klasifikasi Beginner / Some Exposure / Hands-on User
// =============================================================================

export const TEST_USERS = {
  // =========================================================================
  // BEGINNER — Expected: score 0-1, experience "none" → level "Beginner"
  // =========================================================================
  beginner: {
    survey: {
      Name: "Budi Beginner",
      Email: "budi.beginner@test.com",
      Department: "Creative",

      AI_Experience: "Never used one",
      Tools_Used: "None of the above",                            // checkbox: 1 option
      Usage_Context: "I haven't used any",
      Creative_Tasks: "None",                                     // checkbox: 1 option
      Work_Impact: "Not at all",
      Biggest_Friction: "I don't know where to start or what to prompt",
      AI_Sentiment: "Skeptical — I have doubts about quality or ethics",
      AI_Concerns: "Job displacement",
      Prompt_Understanding: "I have no idea",
      Image_AI_Understanding: "I'm not sure",
      AI_Client_Use: "No, and I wouldn't",
      Workshop_Value: "A practical demo of tools I can start using immediately",
    },
    assessment: {
      Name: "Budi Beginner",
      Email: "budi.beginner@test.com",
      Department: "Creative",

      // Part 1 — Awareness (ALL WRONG)
      AI_Image_Tools: "Photoshop (traditional, no AI), I don't know any of these",  // missing Midjourney & DALL-E → 0
      Generative_AI_Meaning: "I'm not sure",                                          // wrong → 0
      Text_AI_Tasks: "I'm not sure",                                                  // wrong → 0

      // Part 2 — Basic Prompting (ALL WRONG)
      Prompt_Definition: "A reminder notification",                                   // wrong → 0
      Better_Prompt: '"coffee shop"',                                                 // wrong → 0
      Good_Prompt_Description: "I don't know",                                        // vague, < 4 words → 0

      // Part 3 — Hands-on Experience
      AI_Image_Prompt_Experience: "No, never",                                        // q7Val=0
      AI_Work_Deliverable: "No",                                                      // q8Val=0
      AI_Output_Not_Right: "Give up and do it manually",                              // wrong → 0
      AI_Tool_Tried: "none",                                                          // blank → 0
    },
    // Expected classification:
    //   Knowledge: 0/6, Written: 0/2, Total: 0/8
    //   Experience: q7=0 + q8=0 = 0 → "none"
    //   Placement: total < 2 and NOT (total >= 1 && exp >= limited) → Beginner
  },

  // =========================================================================
  // SOME EXPOSURE — Expected: score ~2-4, experience "limited" → level "Some Exposure"
  // =========================================================================
  someExposure: {
    survey: {
      Name: "Siti SomeExposure",
      Email: "siti.exposure@test.com",
      Department: "Creative",

      AI_Experience: "Tried a few times out of curiosity",
      Tools_Used: "ChatGPT / Claude / Gemini (text)",             // checkbox: 1 option
      Usage_Context: "Personal use only",
      Creative_Tasks: "Concept ideation / brainstorming, Copywriting or presentation decks",  // checkbox
      Work_Impact: "Slightly — I've experimented but don't rely on it",
      Biggest_Friction: "Outputs don't match creative quality standards",
      AI_Sentiment: "Cautiously optimistic — still figuring it out",
      AI_Concerns: "Loss of creative authenticity",
      Prompt_Understanding: "I've heard the term but can't define it",
      Image_AI_Understanding: "It generates new images based on patterns learned from training data",
      AI_Client_Use: "No, but I'd consider it",
      Workshop_Value: "Understanding where AI fits in our creative process",
    },
    assessment: {
      Name: "Siti SomeExposure",
      Email: "siti.exposure@test.com",
      Department: "Creative",

      // Part 1 — Awareness (2 correct)
      AI_Image_Tools: "Midjourney",                                // only Midjourney, missing DALL-E → 0
      Generative_AI_Meaning: "AI that creates new content (text, images, video) based on a prompt",  // correct → 1
      Text_AI_Tasks: "Writing headlines or copy, Brainstorming campaign concepts",  // correct → 1

      // Part 2 — Basic Prompting (1 correct, 1 wrong)
      Prompt_Definition: "The instruction or description you type to tell the AI what to create",    // correct → 1
      Better_Prompt: '"nice place to drink coffee"',               // wrong → 0
      Good_Prompt_Description: "A prompt should be clear and specific",  // 6 words, no AI keyword → 0.5

      // Part 3 — Hands-on Experience
      AI_Image_Prompt_Experience: "Yes, once or a few times out of curiosity",  // q7Val=1
      AI_Work_Deliverable: "No",                                  // q8Val=0
      AI_Output_Not_Right: "Try a different tool",                // wrong → 0
      AI_Tool_Tried: "I tried ChatGPT once to help me write a social media caption",  // 12 words + "chatgpt" keyword → 1
    },
    // Expected classification:
    //   Knowledge: Q1=0 + Q2=1 + Q3=1 + Q4=1 + Q5=0 + Q9=0 = 3/6
    //   Written: Q6=0.5 + Q10=1 = 1.5/2
    //   Total: 4.5/8
    //   Experience: q7=1 + q8=0 = 1 → "none"
    //   Placement: total >= 2 → Some Exposure ✓
  },

  // =========================================================================
  // HANDS-ON USER — Expected: score 7-8, experience "active" → level "Hands-on User"
  // =========================================================================
  handsOnUser: {
    survey: {
      Name: "Andi HandsOn",
      Email: "andi.handson@test.com",
      Department: "Creative",

      AI_Experience: "Use regularly as part of my workflow",
      Tools_Used: "ChatGPT / Claude / Gemini (text), Midjourney / Firefly / Stable Diffusion / DALL-E (image), Sora / Runway / Kling (video)",  // checkbox: 3 options
      Usage_Context: "Regularly for work tasks",
      Creative_Tasks: "Concept ideation / brainstorming, Moodboards or visual references, Image generation or editing, Copywriting or presentation decks, Client presentations or pitches",  // checkbox: 5 options
      Work_Impact: "Significantly — it's part of my regular process",
      Biggest_Friction: "I don't feel friction — I'm comfortable with them",
      AI_Sentiment: "Excited — it's a creative opportunity",
      AI_Concerns: "Client or legal issues (copyright, IP)",
      Prompt_Understanding: "An advanced technical skill I already use",
      Image_AI_Understanding: "It generates new images based on patterns learned from training data",
      AI_Client_Use: "Yes, and the client knew",
      Workshop_Value: "Discussion about ethics, quality, and client transparency",
    },
    assessment: {
      Name: "Andi HandsOn",
      Email: "andi.handson@test.com",
      Department: "Creative",

      // Part 1 — Awareness (ALL CORRECT)
      AI_Image_Tools: "Midjourney, DALL-E",                       // both present → 1
      Generative_AI_Meaning: "AI that creates new content (text, images, video) based on a prompt",  // correct → 1
      Text_AI_Tasks: "Writing headlines or copy, Brainstorming campaign concepts",  // both present → 1

      // Part 2 — Basic Prompting (ALL CORRECT)
      Prompt_Definition: "The instruction or description you type to tell the AI what to create",    // correct → 1
      Better_Prompt: '"a cozy independent coffee shop in the morning, warm light, wooden interior, film photography style"',  // correct → 1
      Good_Prompt_Description: "A good prompt should include specific details about the image style, lighting, mood, and composition to guide the AI output effectively",  // 19 words + AI keywords → 1

      // Part 3 — Hands-on Experience
      AI_Image_Prompt_Experience: "Yes, regularly for work or client projects",  // q7Val=3
      AI_Work_Deliverable: "Yes, it's a normal part of how I work now",          // q8Val=3
      AI_Output_Not_Right: "Adjust or rewrite the prompt and try again",         // correct → 1
      AI_Tool_Tried: "I use Midjourney regularly to generate concept art for client campaigns and iterate on visual directions",  // 17 words + AI keywords → 1
    },
    // Expected classification:
    //   Knowledge: Q1=1 + Q2=1 + Q3=1 + Q4=1 + Q5=1 + Q9=1 = 6/6
    //   Written: Q6=1 + Q10=1 = 2/2
    //   Total: 8/8
    //   Experience: q7=3 + q8=3 = 6 → "active"
    //   Placement: total >= 6 → Hands-on User ✓
  },
};
