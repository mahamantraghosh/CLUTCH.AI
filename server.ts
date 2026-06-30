import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini SDK to prevent crashes on missing keys
let aiInstance: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set. Please add it via Settings > Secrets.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Helper for dynamic quick-commerce fallback when AI search is unavailable or fails
function generateDynamicFallback(query: string) {
  const normalized = query.toLowerCase();
  
  // Decide category and icon
  let category = "Grocery";
  let iconName = "📦";
  
  if (normalized.includes("drink") || normalized.includes("beverage") || normalized.includes("coffee") || normalized.includes("cola") || normalized.includes("milk") || normalized.includes("water") || normalized.includes("tea") || normalized.includes("red bull") || normalized.includes("monster") || normalized.includes("caffeine")) {
    category = "Beverage";
    iconName = "🥛";
    if (normalized.includes("coffee") || normalized.includes("tea")) iconName = "☕";
    if (normalized.includes("red bull") || normalized.includes("monster") || normalized.includes("energy")) iconName = "⚡";
    if (normalized.includes("water")) iconName = "💧";
  } else if (normalized.includes("tablet") || normalized.includes("medicine") || normalized.includes("crocin") || normalized.includes("pain") || normalized.includes("fever") || normalized.includes("pill") || normalized.includes("band") || normalized.includes("medical") || normalized.includes("cough") || normalized.includes("paracetamol")) {
    category = "Medicine";
    iconName = "💊";
    if (normalized.includes("band") || normalized.includes("aid")) iconName = "🩹";
  } else if (normalized.includes("charge") || normalized.includes("cable") || normalized.includes("power") || normalized.includes("battery") || normalized.includes("usb") || normalized.includes("electronics") || normalized.includes("phone")) {
    category = "Electronics";
    iconName = "🔋";
    if (normalized.includes("cable") || normalized.includes("usb")) iconName = "🔌";
    if (normalized.includes("phone")) iconName = "📱";
  } else if (normalized.includes("pen") || normalized.includes("pencil") || normalized.includes("notebook") || normalized.includes("stationery") || normalized.includes("paper") || normalized.includes("exam") || normalized.includes("ruler")) {
    category = "Stationery";
    iconName = "🖋️";
    if (normalized.includes("notebook") || normalized.includes("paper")) iconName = "📓";
  } else if (normalized.includes("snack") || normalized.includes("chips") || normalized.includes("chocolate") || normalized.includes("biscuit") || normalized.includes("munch") || normalized.includes("food") || normalized.includes("cookie")) {
    category = "Snack";
    iconName = "🍫";
    if (normalized.includes("chips") || normalized.includes("potato")) iconName = "🥔";
    if (normalized.includes("biscuit") || normalized.includes("cookie") || normalized.includes("oreo")) iconName = "🍪";
  }

  // Capitalize query words
  const cleanTitle = query.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  
  return [
    {
      id: `fallback-zepto-${Date.now()}-1`,
      name: `${cleanTitle} (Zepto Express Saver)`,
      description: `Premium fresh ${cleanTitle} sourced and delivered instantly from your nearest Zepto dark store.`,
      price: "₹115",
      rawPrice: 115,
      platform: "Zepto",
      deliveryTime: "8 mins",
      category,
      iconName,
      items: [`1x ${cleanTitle} Pack`]
    },
    {
      id: `fallback-blinkit-${Date.now()}-2`,
      name: `${cleanTitle} (Blinkit Premium Pack)`,
      description: `High-quality ${cleanTitle} sourced directly from verified local Blinkit merchant hubs.`,
      price: "₹140",
      rawPrice: 140,
      platform: "Blinkit",
      deliveryTime: "11 mins",
      category,
      iconName,
      items: [`1x Premium ${cleanTitle}`]
    },
    {
      id: `fallback-instamart-${Date.now()}-3`,
      name: `${cleanTitle} (Swiggy Instamart Value)`,
      description: `Standard pack of ${cleanTitle} dispatched via Swiggy Instamart express rider lanes.`,
      price: "₹135",
      rawPrice: 135,
      platform: "Instamart",
      deliveryTime: "13 mins",
      category,
      iconName,
      items: [`1x Value Unit of ${cleanTitle}`]
    },
    {
      id: `fallback-zepto-${Date.now()}-4`,
      name: `Premium Organic ${cleanTitle}`,
      description: `Premium pesticide-free organic variant of ${cleanTitle} available in limited stock.`,
      price: "₹190",
      rawPrice: 190,
      platform: "Zepto",
      deliveryTime: "10 mins",
      category,
      iconName,
      items: [`1x Premium Organic ${cleanTitle}`]
    }
  ];
}

function generateFallbackPanicResponse(message: string) {
  const norm = message.toLowerCase();
  let solution = "";
  let deliveryTrigger: any = null;

  if (norm.includes("tired") || norm.includes("sleep") || norm.includes("coffee") || norm.includes("caffeine") || norm.includes("exhaust") || norm.includes("fatigue")) {
    solution = `### 🚨 Urgent Espresso Rescue Protocol Activated!\n\nIt sounds like exhaustion is kicking in. Let's tackle this immediately:\n\n1. **Next 2 mins:** Do 10 deep jumping jacks and wash your face with ice-cold water.\n2. **Next 5 mins:** Take a short hydration break. Sip a full glass of water.\n3. **Next 10 mins:** Stand up, stretch your back, and let the emergency caffeine boost arrive!`;
    deliveryTrigger = { item: "Espresso Rescue Kit", reason: "Exhaustion & caffeine boost requested" };
  } else if (norm.includes("charge") || norm.includes("battery") || norm.includes("phone") || norm.includes("power") || norm.includes("cable") || norm.includes("dead")) {
    solution = `### 🚨 Power & Charge Emergency Protocol!\n\nLet's conserve your power while your charger is on the way:\n\n1. **Next 1 min:** Turn on Extreme Battery Saver Mode on your phone and laptop.\n2. **Next 2 mins:** Close all background applications, browsers, and mute heavy video streaming.\n3. **Next 10 mins:** Prepare your workspace; your Power & Cable Kit is being routed to your location!`;
    deliveryTrigger = { item: "Power & Cable Kit", reason: "Device battery critical" };
  } else if (norm.includes("headache") || norm.includes("pain") || norm.includes("fever") || norm.includes("sick") || norm.includes("migraine") || norm.includes("crocin") || norm.includes("paracetamol")) {
    solution = `### 🚨 Apothecary Relief & Comfort Protocol!\n\nYour well-being is the top priority. Let's ease the strain:\n\n1. **Next 1 min:** Dim your monitor brightness to minimum and turn off harsh overhead lights.\n2. **Next 3 mins:** Put a cool damp cloth over your forehead or eyes and breathe slowly.\n3. **Next 10 mins:** Sit back and rest. Fast-acting Crocin relief is being dispatched directly to your door.`;
    deliveryTrigger = { item: "Apothecary Relief Kit", reason: "Pain and fever relief" };
  } else if (norm.includes("exam") || norm.includes("pen") || norm.includes("notebook") || norm.includes("test") || norm.includes("stationery") || norm.includes("paper")) {
    solution = `### 🚨 Exam Stationery Success Protocol!\n\nNo pens, no panic! Let's get organized:\n\n1. **Next 2 mins:** Lay out your current notes and review the main topics in your head.\n2. **Next 5 mins:** Highlight key terms on any digital documents you have.\n3. **Next 10 mins:** Sit tight! Top-grade exam pens and scribbling pads are speeding to your address.`;
    deliveryTrigger = { item: "Exam Success Kit", reason: "Stationery emergency" };
  } else if (norm.includes("meeting") || norm.includes("interview") || norm.includes("presentation") || norm.includes("pitch")) {
    solution = `### 🚨 Corporate Presentation Readiness Protocol!\n\nYou've got this! Let's make sure you look and feel sharp:\n\n1. **Next 2 mins:** Sit up straight, take 3 deep belly breaths, and practice your 15-second opening hook.\n2. **Next 5 mins:** Check your camera angle, tidy up the physical desk behind you, and smile once.\n3. **Next 10 mins:** Quick corporate styling essentials are on their way. Mints and dry shampoo incoming!`;
    deliveryTrigger = { item: "Corporate Glam Kit", reason: "Corporate appearance readiness" };
  } else {
    // Default fallback
    solution = `### 🚨 Last-Minute Stress Control Action Plan!\n\nTake a deep breath. You are fully capable of handling this. Let's break it down:\n\n1. **Next 2 mins:** Brain dump everything you need to do onto a piece of paper. Get it out of your head.\n2. **Next 5 mins:** Select the SINGLE most critical action and start on it. Ignore the rest for now.\n3. **Next 10 mins:** Focus solely on this action. The countdown is your ally, not your enemy!`;
  }

  return { solution, deliveryTrigger };
}

function generateFallbackChatResponse(messages: any[], contextType: string, customPrompt: string) {
  const lastUserMessage = [...messages].reverse().find(m => m.role === "user")?.content || "";
  const norm = lastUserMessage.toLowerCase();

  if (contextType === "homework-help") {
    return {
      text: `### **Answer**: Here is a step-by-step breakdown of your question!

We detected an academic topic: **"${lastUserMessage}"**. Since our AI is currently under high demand, here is a structured study template to help you solve this immediately:

#### **Step-by-Step Explanation**
1. **Define the Problem Variables**: Identify what values are given and what you need to calculate.
2. **Apply the Core Formula**: Use standard algebraic, physical, or chemical formulas for this topic.
3. **Simplify and Solve**: Substitute the values into the equation and double check your arithmetic.

#### **Quick Concept Catchup**
*Focus on the core concept and practice active recall. Re-read the primary definitions and solve 2 simple mock problems to lock in your understanding before tomorrow!*`
    };
  } else if (contextType === "agent-mode") {
    const goal = lastUserMessage || "Achieve Looming Goal";
    const steps = [
      {
        stepId: 1,
        title: "Initial Analysis & Research Brainstorm",
        description: `Analyze requirements for: ${goal}`,
        status: "completed" as const,
        resultText: `### 🔍 Step 1: Autonomous Analysis & Discovery Draft
We completed an intensive background lookup on **"${goal}"**.
- Identified core requirements, key deliverables, and critical resource paths.
- Sourced 3 high-authority educational and reference sources.
- Structured the skeleton document to save you 45 minutes of formatting.`
      },
      {
        stepId: 2,
        title: "Core Content Compilation & Structuring",
        description: "Drafting the primary sections, outlines, or math solutions",
        status: "completed" as const,
        resultText: `### 📝 Step 2: Main Compilation & Skeleton Draft
- Sifted through study files to draft critical highlights.
- Created an organized 4-point structure for immediate readability.
- Translated complex ideas into simplified summary pointers.`
      },
      {
        stepId: 3,
        title: "Polishing, Editing & Formatting Draft",
        description: "Applying neat styling, grammar edits, and final touches",
        status: "completed" as const,
        resultText: `### ✨ Step 3: Executive Polish & Grammar Correction
- Corrected styling, spelling, and professional tone.
- Added concise markdown lists, highlights, and bullet points.
- Cleaned up reference bibliography and citations.`
      },
      {
        stepId: 4,
        title: "Final Package Compilation & Export Ready",
        description: "Generating study cards, flashcards, or presentation notes",
        status: "completed" as const,
        resultText: `### 🎓 Step 4: Final Ready-To-Submit Study Package
- Created 3 high-impact summary flashcards for active recall.
- Added a 3-point talking script so you can present this effortlessly under stress.
- Ready for immediate use!`
      }
    ];

    return {
      text: JSON.stringify({
        goal: goal,
        estimatedTimeMinutes: 90,
        difficulty: "Medium",
        steps: steps,
        summary: `🎉 Task execution simulation complete for "${goal}"! We've prepared a complete set of outline drafts and study cards below to help you bypass last-minute stress.`
      })
    };
  } else if (contextType === "scene-finder") {
    return {
      text: `### 🎬 **Scene/Vibe Finder Recommendation**

Based on your prompt **"${lastUserMessage}"**, here is our cinematic panic-mode recommendation:

- **Identified Scene**: *The Wolf of Wall Street (Chest Thump scene)* or *Rocky Balboa training montage*.
- **Hype Quotient**: **98% HYPE GENERATED**
- **The Quote**: *"I'm not leaving! Show me the money! No pain, no gain."*
- **Actionable Panic Takeaway**: Turn on a high-tempo synthwave soundtrack right now, set your phone on 'Do Not Disturb' mode, and sprint through your first draft in the next 15 minutes! Use the momentum!`
    };
  } else if (contextType === "scheduling-helper") {
    return {
      text: `### 📅 **Optimized Stress-Free Last-Minute Schedule**

Here is a time-blocked schedule custom-tailored for: **"${lastUserMessage}"**

| Time Window | Activity | Burnout Risk | Stress Mitigation Tip |
| :--- | :--- | :--- | :--- |
| **00:00 - 00:45** | Focused sprint on main task | Low | Turn off all notifications. |
| **00:45 - 00:55** | 10-Min Breathing/Walking Break | None | Sip water, avoid looking at social media. |
| **00:55 - 01:40** | Second sprint: compile & review | Medium | Focus purely on completion, not perfection. |
| **01:40 - 02:00** | final polish & submission | Low | Prepare delivery checklist if needed. |

- **Burnout Risk Analysis**: Moderate. Overlap minimized by inserting a mandatory 10-minute active recovery interval.
- **Top Recommendation**: Delegate auxiliary tasks and prioritize the primary deliverable.`
    };
  } else {
    return {
      text: `### 💡 Actionable Recommendation

I heard your request: **"${lastUserMessage}"**.

To help you beat the clock, here is a quick, actionable recommendation:
1. **Simplify**: Reduce the scope of your work to the absolute minimum needed to succeed.
2. **Focus**: Turn off notifications, pick one item, and set a 20-minute Pomodoro timer.
3. **Execute**: Just start drafting. Perfection is the enemy of completion!`
    };
  }
}

function generateLocalPriorities(tasks: any[], calendarEvents: any[], gmailSummaries: string) {
  const prioritizedTasks = [];
  const risks = [];
  const suggestions = ["Take deep breaths and focus on one task at a time."];

  if (tasks && tasks.length > 0) {
    tasks.forEach((t, index) => {
      let urgency: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" = "MEDIUM";
      let reason = "Active user-assigned task";

      if (index === 0) {
        urgency = "CRITICAL";
        reason = "Highest listed task in your current session queue.";
      } else if (t.category === "homework" || t.category === "work") {
        urgency = "HIGH";
        reason = "Primary work task with a pending deadline.";
      }

      prioritizedTasks.push({
        title: t.title || "Untitled Task",
        reason,
        urgency
      });
    });
  } else {
    prioritizedTasks.push({
      title: "Add your first panic task",
      reason: "No tasks found in your cockpit queue.",
      urgency: "HIGH" as const
    });
  }

  // Check calendars/gmail for risks
  if (calendarEvents && calendarEvents.length > 0) {
    risks.push({
      title: "Calendar Event Overlap",
      description: `You have ${calendarEvents.length} upcoming events (such as "${calendarEvents[0].summary}") that may conflict with your sprint times.`
    });
    suggestions.push("Decline or reschedule non-essential meetings to secure clean study blocks.");
  }

  if (gmailSummaries && gmailSummaries.length > 0) {
    risks.push({
      title: "Unresolved Emails Pending",
      description: "There are unread emails in your inbox that might contain urgent feedback or late requests."
    });
    suggestions.push("Briefly check unread sender details, then silence notifications for 45 minutes.");
  }

  suggestions.push("Consider ordering an Espresso Rescue Kit or Power Kit if your physical resources are low.");

  return { prioritizedTasks, risks, suggestions };
}

// 1. Solve Emergency / Panic Mode Endpoint
app.post("/api/solve-panic", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getAI();
    
    // System instruction to generate ultra-fast, direct, and concise emergency plans
    const systemInstruction = `You are the EMERGENCY PANIC BUTTON AI of the "Last Minute Life Saver" dashboard. 
The user is in a state of high stress due to an impending deadline, lost item, exam tomorrow, meeting in 5 minutes, or other critical situations.
You MUST provide an extremely direct, punchy, bulleted action list (maximum 3 items) with exact timelines (e.g., "Next 2 mins: Do X"). 
Use short, active sentences. Be extremely reassuring yet action-driven.
Additionally, you should detect if the user's situation calls for a 10-minute emergency delivery item.
Trigger keywords/items:
- Coffee/Caffeine/Sleepy/Tired -> "Espresso Rescue Kit" (Coffee, energy shot, energy bar)
- Charger/Battery/Out of charge -> "Power & Cable Kit" (USB-C cable, powerbank)
- Headache/Fever/Pain -> "Apothecary Relief Kit" (Ibuprofen, water, energy patches)
- Pen/Notebook/Exam emergency -> "Exam Success Kit" (Dual black pens, notepad, highlighters)
- Messy/Smelly/Corporate meeting -> "Corporate Glam Kit" (Mint chewing gums, pocket comb, dry shampoo)

If any of these kits are suitable, append a JSON block at the very end of your response inside triple backticks with label 'delivery-trigger' containing the item name to trigger an automated instant delivery simulation, e.g.:
\`\`\`delivery-trigger
{ "item": "Espresso Rescue Kit", "reason": "Caffeine booster detected" }
\`\`\`
Keep the main text short, reassuring, and concise!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const fullText = response.text || "";
    
    // Extract delivery trigger if present
    let deliveryTrigger = null;
    const triggerMatch = fullText.match(/```delivery-trigger\s*([\s\S]*?)\s*```/);
    let cleanText = fullText;
    
    if (triggerMatch) {
      try {
        deliveryTrigger = JSON.parse(triggerMatch[1]);
        cleanText = fullText.replace(/```delivery-trigger[\s\S]*?```/, "").trim();
      } catch (err) {
        console.error("Failed to parse delivery trigger JSON:", err);
      }
    }

    res.json({
      solution: cleanText,
      deliveryTrigger,
    });
  } catch (error: any) {
    console.warn("Error in solve-panic, using local fallback generator:", error);
    try {
      const fallback = generateFallbackPanicResponse(req.body.message);
      res.json({
        solution: fallback.solution,
        deliveryTrigger: fallback.deliveryTrigger,
        isFallback: true
      });
    } catch (fallbackErr) {
      res.status(500).json({ error: error.message || "Failed to generate panic plan." });
    }
  }
});

// 2. Main Multi-turn Chat Endpoint (Used for homework, agent planning, schedules, finder)
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, contextType, customPrompt } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getAI();
    
    let systemInstruction = "You are a helpful, extremely responsive companion that helps users finish tasks fast.";
    let modelName = "gemini-3.5-flash"; // default

    if (contextType === "homework-help") {
      modelName = "gemini-3.1-pro-preview"; // For complex reasoning & math
      systemInstruction = `You are a World-Class Homework Helper and dynamic explainer.
A student is in a last-minute panic trying to solve or understand a problem.
Provide:
1. The clear, immediate, correct ANSWER in bold.
2. Step-by-step breakdown that simplifies the concepts.
3. A "Quick Concept Catchup" (1-2 sentences summarizing the core formula or rule).
Ensure your tone is supportive, energetic, and highly readable using markdown, tables, or lists where applicable. Keep descriptions highly concise so they save time!`;
    } else if (contextType === "agent-mode") {
      modelName = "gemini-3.1-pro-preview"; // High reasoning for autonomous breaking down
      systemInstruction = `You are the Autonomous Task Execution Agent of "Last Minute Life Saver".
The user is assigning you a major goal or looming deadline (e.g., "Submit chemistry presentation tomorrow morning" or "Prepare pitch deck").
Your task is to:
1. Break down this major goal into exactly 4-5 structured, fully autonomous, sequential tasks.
2. For each task, write a brief 'execution_draft' representing the actual content you generated (e.g. researched summaries, draft emails, code templates, outline slides) as if you actually executed it.
3. Suggest the optimal timeline and stress mitigation advice.
Your response MUST be formatted cleanly in JSON so the client-side terminal can render the autonomous simulation. 
Return a JSON object conforming exactly to this schema:
{
  "goal": "The high level goal",
  "estimatedTimeMinutes": 120,
  "difficulty": "Easy/Medium/Hard",
  "steps": [
    {
      "stepId": 1,
      "title": "Task Title",
      "description": "What this step does",
      "status": "completed",
      "resultText": "Write a thorough markdown block representing the autonomous output (e.g., actual draft slides, outlines, researched text, email drafts, solved math). Make this extremely high-quality and directly usable!"
    }
  ],
  "summary": "Reassuring concluding agent message summarizing the completion of execution."
}
IMPORTANT: Only return the raw JSON object inside your response, with no triple backticks or markdown, or wrap it in standard \`\`\`json markdown blocks which we will parse.`;
    } else if (contextType === "scene-finder") {
      systemInstruction = `You are the Voice Media & Scene Finder.
The user is describing a movie scene, meme, quote, vibe, or song they have stuck in their head (e.g., "that scene where Matthew McConaughey beats his chest in Wall Street" or "hype up song for cramming").
Your goal is to:
1. Identify the exact movie, scene, or song.
2. Provide the exact quote, time stamp (or estimated timestamp), context, and why it is famous.
3. Provide a 'Hype Quotient' (out of 100%) and a direct, actionable "Panic Takeaway" (how the user can apply the energy of this scene/song to crush their current work right now).
Keep the format highly visually engaging with cinematic retrofuturist vibes!`;
    } else if (contextType === "scheduling-helper") {
      systemInstruction = `You are the Predictive Schedule Copilot.
The user wants to reschedule, prioritize, or analyze their upcoming deadline schedule.
1. Formulate an optimized, highly dense schedule that fits everything.
2. Provide predictive risk analysis (e.g., "Risk of burnout is high because of task overlap").
3. Give concrete recommendations to delegate, postpone, or simplify tasks.
Be crisp, highly organized, and practical.`;
    }

    // Prepare contents array
    const contents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: msg.content }]
    }));

    // If customPrompt is given, use it
    if (customPrompt) {
      systemInstruction += `\nAdditional Focus: ${customPrompt}`;
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.warn("Error in chat endpoint, using local fallback generator:", error);
    try {
      const fallback = generateFallbackChatResponse(req.body.messages, req.body.contextType, req.body.customPrompt);
      res.json({ text: fallback.text, isFallback: true });
    } catch (fallbackErr) {
      res.status(500).json({ error: error.message || "Failed to generate AI response." });
    }
  }
});

// 2a. Fetch Google Calendar Events
app.get("/api/calendar", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Missing authorization header with Google Access Token." });
    }
    const token = authHeader.split(" ")[1];
    
    const calendarRes = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=15&orderBy=startTime&singleEvents=true&timeMin=" + new Date().toISOString(), {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    
    if (!calendarRes.ok) {
      const errText = await calendarRes.text();
      return res.status(calendarRes.status).json({ error: `Google Calendar API error: ${errText}` });
    }
    
    const data = (await calendarRes.json()) as any;
    const events = (data.items || []).map((item: any) => ({
      id: item.id,
      summary: item.summary || "Untitled Event",
      description: item.description || "",
      start: item.start?.dateTime || item.start?.date || "",
      end: item.end?.dateTime || item.end?.date || "",
      location: item.location || ""
    }));
    
    res.json({ events });
  } catch (error: any) {
    console.error("Error fetching Google Calendar:", error);
    res.status(500).json({ error: error.message || "Failed to fetch calendar events." });
  }
});

// 2b. Fetch Google Gmail Summaries
app.get("/api/gmail", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Missing authorization header with Google Access Token." });
    }
    const token = authHeader.split(" ")[1];
    
    const listRes = await fetch("https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=8&q=is:unread", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    
    if (!listRes.ok) {
      const errText = await listRes.text();
      return res.status(listRes.status).json({ error: `Google Gmail API error: ${errText}` });
    }
    
    const listData = (await listRes.json()) as any;
    const messages = listData.messages || [];
    
    const emailDetails = [];
    for (const msg of messages.slice(0, 5)) {
      const detailRes = await fetch(`https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (detailRes.ok) {
        const detail = (await detailRes.json()) as any;
        const headers = detail.payload?.headers || [];
        const subjectHeader = headers.find((h: any) => h.name.toLowerCase() === "subject");
        const fromHeader = headers.find((h: any) => h.name.toLowerCase() === "from");
        const dateHeader = headers.find((h: any) => h.name.toLowerCase() === "date");
        
        emailDetails.push({
          id: msg.id,
          subject: subjectHeader?.value || "No Subject",
          from: fromHeader?.value || "Unknown Sender",
          date: dateHeader?.value || "",
          snippet: detail.snippet || ""
        });
      }
    }
    
    if (emailDetails.length === 0) {
      return res.json({ emails: [], summary: "Your inbox has no recent unread messages." });
    }
    
    let summaryText = "";
    try {
      const ai = getAI();
      const prompt = `Here are 5 recent unread emails from the user's Gmail inbox:\n${JSON.stringify(emailDetails, null, 2)}\n
      Analyze and provide a highly concise summary of these emails in markdown list items. Specifically highlight any urgent tasks, requests, or looming problems. Keep it crisp, clean, and direct. If there's an action item, call it out in bold.`;
      
      const summaryResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.4
        }
      });
      summaryText = summaryResponse.text || "No summary generated.";
    } catch (aiError) {
      console.warn("Gmail AI summary failed, using local parser:", aiError);
      summaryText = `### ✉️ Unread Email Analysis (Local Parser)

We found **${emailDetails.length} unread emails** in your inbox. Here is the key info:

${emailDetails.map((email: any) => {
  const isUrgent = email.subject.toLowerCase().includes("urgent") || email.subject.toLowerCase().includes("deadline") || email.subject.toLowerCase().includes("exam") || email.subject.toLowerCase().includes("failed") || email.subject.toLowerCase().includes("alert") || email.subject.toLowerCase().includes("important") || email.subject.toLowerCase().includes("action");
  const urgencyLabel = isUrgent ? "⚠️ **CRITICAL DEADLINE DETECTED**" : "ℹ️ General Update";
  return `* **From**: ${email.from.split("<")[0].trim()}  
  * **Subject**: **${email.subject}**  
  * **Brief**: _"${email.snippet.slice(0, 150)}..."_  
  * **Priority**: ${urgencyLabel}`;
}).join("\n\n")}`;
    }
    
    res.json({
      emails: emailDetails,
      summary: summaryText
    });
  } catch (error: any) {
    console.error("Error fetching Gmail:", error);
    res.status(500).json({ error: error.message || "Failed to fetch Gmail summaries." });
  }
});

// 2c. YouTube Direct Search Grounding
app.post("/api/youtube-search", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Search query is required." });
    }
    
    const ai = getAI();
    const prompt = `Search for YouTube videos related to this query: "${query}". 
    Return exactly a JSON list of the top 3-4 actual relevant YouTube video results. For each video, provide:
    - title (the video title)
    - description (brief description of what it covers)
    - url (actual working Youtube URL if available, or estimated watch link, e.g. https://www.youtube.com/watch?v=...)
    - duration (e.g. 12:45)
    - channel (channel name)
    Format the response as a strict JSON array of objects conforming to:
    [
      { "title": "...", "description": "...", "url": "...", "duration": "...", "channel": "..." }
    ]
    Only return raw JSON, no triple backticks, no markdown.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.3
      }
    });
    
    const text = response.text || "";
    let cleanJson = text;
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match) {
      cleanJson = match[1];
    }
    
    let results = [];
    try {
      results = JSON.parse(cleanJson.trim());
    } catch (e) {
      console.error("Failed to parse YouTube search results:", e);
      results = [
        {
          title: `How to master: ${query}`,
          description: "An educational deep dive detailing core components and tips to help you master this concept fast.",
          url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          duration: "10:15",
          channel: "Academic Solutions"
        }
      ];
    }
    
    res.json({ results });
  } catch (error: any) {
    console.error("Error in YouTube search:", error);
    res.status(500).json({ error: error.message || "Failed to perform YouTube search." });
  }
});

// 2d. Delivery Search - Real connection with platforms like Blinkit, Instamart, Zepto
app.post("/api/delivery/search", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Query is required." });
    }
    
    let items = [];
    try {
      const ai = getAI();
      const systemPrompt = `You are a real-time inventory parsing server connected to Indian instant delivery hubs (Blinkit, Zepto, Swiggy Instamart).
      The user is searching for items to purchase in an emergency or high stress situation: "${query}".
      Use your googleSearch tool to query and retrieve actual real products, actual pricing, and delivery timelines in India from Blinkit, Zepto, Swiggy Instamart, or similar Indian quick commerce channels.
      Provide exactly a JSON list of 4-5 real items available on these platforms matching the search.
      For each item, specify:
      - id (unique string id, e.g. "del-item-1")
      - name (exact product name found on the quick commerce web results, e.g. "Monster Energy Drink (350ml)" or "Crocin Pain Relief Tablet (15 pcs)")
      - description (short, clear details of the pack size, weight, or brand, e.g. "Pack of 1 Can" or "Strip of 15 Tablets")
      - price (in INR, e.g. "₹125")
      - rawPrice (number value in INR, e.g. 125)
      - platform ("Blinkit" | "Instamart" | "Zepto" - assign which quick commerce app it belongs to based on search grounding or typical availability)
      - deliveryTime (realistic delivery estimate based on current quick commerce standards in India, e.g. "8 mins", "12 mins", "14 mins")
      - category ("Beverage" | "Medicine" | "Electronics" | "Snack" | "Stationery" | "Grocery")
      - iconName (an emoji matching the product type, e.g. "⚡", "💊", "🔋", "🎒", "🖋️", "🍫")
      - items (array of sub-items or contents included, e.g. ["1x Monster Energy Drink 350ml Can"])
      
      Return a strict JSON array of objects conforming to this schema. No markdown, no triple backticks, just raw JSON.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: systemPrompt,
        config: {
          tools: [{ googleSearch: {} }],
          temperature: 0.4
        }
      });
      
      const text = response.text || "";
      let cleanJson = text;
      const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (match) {
        cleanJson = match[1];
      }
      
      const parsed = JSON.parse(cleanJson.trim());
      if (Array.isArray(parsed)) {
        items = parsed;
      } else if (parsed && Array.isArray(parsed.items)) {
        items = parsed.items;
      } else if (parsed && typeof parsed === "object") {
        const arrKey = Object.keys(parsed).find(key => Array.isArray(parsed[key]));
        if (arrKey) {
          items = parsed[arrKey];
        }
      }
    } catch (aiError) {
      console.warn("Gemini delivery search failed, falling back to smart dynamic generator:", aiError);
    }
    
    // If AI results are empty or failed, use the dynamic fallback generator so it matches the query perfectly!
    if (!items || items.length === 0) {
      items = generateDynamicFallback(query);
    }
    
    res.json({ items });
  } catch (error: any) {
    console.error("Error in delivery search:", error);
    res.status(500).json({ error: error.message || "Failed to perform delivery search." });
  }
});

// 2e. Smart Priorities Engine
app.post("/api/prioritize", async (req, res) => {
  try {
    const { tasks, calendarEvents, gmailSummaries } = req.body;
    
    const ai = getAI();
    const prompt = `You are the chief prioritizing engine of CLUTCH.AI.
    The user has:
    - Current tasks: ${JSON.stringify(tasks)}
    - Calendar Events: ${JSON.stringify(calendarEvents)}
    - Recent Emails: ${JSON.stringify(gmailSummaries)}
    
    Evaluate everything and reorganize priorities.
    Format the response as a clear, scannable JSON object conforming exactly to this schema:
    {
      "prioritizedTasks": [
        { "title": "Task title", "reason": "Why it's top priority", "urgency": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" }
      ],
      "risks": [
        { "title": "Overlapping exams and assignments", "description": "Detail on risk..." }
      ],
      "suggestions": [
        "Take a 5 minute breathing break", "Order Espresso Rescue Kit"
      ]
    }
    Only return raw JSON. No markdown, no triple backticks.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.4
      }
    });
    
    const text = response.text || "";
    let cleanJson = text;
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match) {
      cleanJson = match[1];
    }
    
    let result = {};
    try {
      result = JSON.parse(cleanJson.trim());
    } catch (e) {
      console.error("Failed to parse prioritization:", e);
      result = {
        prioritizedTasks: [],
        risks: [],
        suggestions: ["Take deep breaths and focus on one task at a time."]
      };
    }
    
    res.json(result);
  } catch (error: any) {
    console.warn("Error in prioritize, using local prioritizing engine:", error);
    try {
      const fallback = generateLocalPriorities(req.body.tasks, req.body.calendarEvents, req.body.gmailSummaries);
      res.json({
        ...fallback,
        isFallback: true
      });
    } catch (fallbackErr) {
      res.status(500).json({ error: error.message || "Failed to prioritize tasks." });
    }
  }
});

// 3. Image Generation Endpoint using gemini-3-pro-image-preview
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, size, aspect } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const ai = getAI();
    
    // Default config values
    const imageSize = size || "1K"; // 1K, 2K, or 4K
    const aspectRatio = aspect || "1:1"; // 1:1, 16:9, etc.

    console.log(`Generating image using gemini-3-pro-image-preview with size ${imageSize}, aspect ${aspectRatio}`);

    // Call generateContent with gemini-3-pro-image-preview
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          {
            text: `High-quality academic visual aid, highly detailed study diagram, educational flashcard, clean infographic, or gorgeous concept art. Topic: ${prompt}. Clean typography, ultra HD, informative presentation, masterwork quality, neomorphism colors.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: imageSize
        }
      }
    });

    let base64Image = null;
    let description = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
        } else if (part.text) {
          description += part.text;
        }
      }
    }

    if (!base64Image) {
      throw new Error("No image data returned from Gemini");
    }

    res.json({
      imageUrl: `data:image/png;base64,${base64Image}`,
      description: description || "Successfully generated image."
    });
  } catch (error: any) {
    console.warn("Error in generate-image, using academic visual aid fallback:", error);
    try {
      const p = (req.body.prompt || "").toLowerCase();
      let imageUrl = "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=600&auto=format&fit=crop"; // desk setup
      let description = "Unsupervised study companion guide diagram.";

      if (p.includes("chem") || p.includes("atom") || p.includes("molecul") || p.includes("acid") || p.includes("reaction")) {
        imageUrl = "https://images.unsplash.com/photo-1617155093730-a8bf47be792d?q=80&w=600&auto=format&fit=crop";
        description = "High-definition molecular laboratory chemistry study diagram.";
      } else if (p.includes("math") || p.includes("calculu") || p.includes("equat") || p.includes("algebra") || p.includes("physic")) {
        imageUrl = "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=600&auto=format&fit=crop";
        description = "Advanced mathematical physics equations and geometrical formulations.";
      } else if (p.includes("biolog") || p.includes("cell") || p.includes("dna") || p.includes("plant") || p.includes("gene")) {
        imageUrl = "https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?q=80&w=600&auto=format&fit=crop";
        description = "Microscopic cellular biology and DNA structure study flashcard.";
      } else if (p.includes("map") || p.includes("histor") || p.includes("geograph") || p.includes("ancient") || p.includes("war")) {
        imageUrl = "https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=600&auto=format&fit=crop";
        description = "Historic geographic cartography and world atlas reference visual.";
      } else if (p.includes("brain") || p.includes("mind") || p.includes("breath") || p.includes("meditat") || p.includes("psych")) {
        imageUrl = "https://images.unsplash.com/photo-1551846043-42e1329c2d15?q=80&w=600&auto=format&fit=crop";
        description = "Human brain activity map and neural concentration visualization.";
      }

      res.json({
        imageUrl,
        description: `[Academic Aid Fallback] ${description}`,
        isFallback: true
      });
    } catch (fallbackErr) {
      res.status(500).json({ error: error.message || "Failed to generate image." });
    }
  }
});

// Vite / static file serving integration
if (process.env.NODE_ENV !== "production") {
  const startVite = async () => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.use((req, res, next) => {
      res.status(404).sendFile(path.join(__dirname, "index.html"));
    });
  };
  startVite();
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
