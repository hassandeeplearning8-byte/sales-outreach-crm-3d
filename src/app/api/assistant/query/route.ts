import { NextRequest, NextResponse } from "next/server";
import { AssistantResponse } from "@/types/assistant";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, plantCode } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Query string is required" }, { status: 400 });
    }

    const startTime = Date.now();
    const apiKey = process.env.GEMINI_API_KEY;
    let salesAnswer = "";

    if (apiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are an elite B2B Sales Outreach Coach & Copilot helping sales interns and SDRs at an AI automation & SaaS company.
The intern asked: "${query}"

Guidelines:
1. Provide actionable, high-converting outbound advice, exact LinkedIn InMail scripts, or objection rebuttals.
2. If they ask for an InMail or cold message, keep it under 75 words, value-first, ending with a low-friction CTA (e.g. 15-minute intro call).
3. If they ask about an objection (e.g. "already have a vendor", "no budget", "send info first"), provide a psychological reframing and an exact word-for-word rebuttal script.
4. If they ask in Roman Urdu or Urdu-English mix, reply in natural Roman Urdu with English scripts.
5. Keep formatting clean with bold headings and bullet points.`,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 800,
              },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          salesAnswer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
        }
      } catch (err) {
        console.warn("Gemini call failed, falling back to local sales playbook:", err);
      }
    }

    if (!salesAnswer) {
      const qLower = query.toLowerCase();

      if (qLower.includes("vendor") || qLower.includes("already have")) {
        salesAnswer = `**Objection Rebuttal: "We Already Have a Vendor"**\n\n**Mindset Reframing:**\nNever bash their existing vendor. Acknowledge their vendor, then position our AI solution as an augmentation or benchmark layer, not an immediate replacement.\n\n**Exact Rebuttal Script:**\n> *"That makes total sense — most established leaders we partner with already have an incumbent vendor. We actually don't ask you to replace them. Our AI runs alongside your current workflow to benchmark hidden variances and save 15+ hours weekly on manual follow-ups. Would you be open to a 10-minute side-by-side comparison this Thursday?"*`;
      } else if (qLower.includes("budget") || qLower.includes("no budget") || qLower.includes("expensive")) {
        salesAnswer = `**Objection Rebuttal: "We Don't Have Budget Right Now"**\n\n**Mindset Reframing:**\nBudget is a question of priority and ROI. If $1 spent saves $4 in the first 45 days, budget is unlocked from operational savings.\n\n**Exact Rebuttal Script:**\n> *"Totally understand — quarterly allocations are tight everywhere. That's why our clients typically pilot with our Starter tier ($499/mo), which pays for itself within the first 14 days by eliminating 75% of manual qualification time. Let's do a brief 15-min discovery to calculate your exact ROI before touching any budget."*`;
      } else if (qLower.includes("inmail") || qLower.includes("cold email") || qLower.includes("pitch") || qLower.includes("logistics")) {
        salesAnswer = `**High-Converting 3-Touch InMail Script:**\n\n**Subject / Hook:** Quick question regarding dispatch bottleneck mitigation\n\n> *"Hi {{FirstName}}, noticed your team's expansion in regional distribution. Most logistics heads we speak with are losing 8-12 hours weekly reconciling supplier ETAs and tracking overdue dispatch lines manually.\n>\n> We built an AI Copilot that automatically flags delivery slips 48 hours before they stall operations.\n>\n> Would you be opposed to a brief 15-minute intro this week to see if this saves your team 10+ hours weekly?"*`;
      } else {
        salesAnswer = `**Sales Outbound Recommendation:**\n\n**1. Hook:** Reference a specific signal from their LinkedIn profile, recent funding round, or hiring spree.\n**2. Core Problem:** Point out the exact friction point: manual research, delayed candidate screening, or lack of pipeline visibility.\n**3. Low-Friction Call-to-Action (CTA):** End with a low-friction question: *"Would you be open to a brief 15-minute discovery call this Thursday to see how this works for your team?"*`;
      }
    }

    const salesResponse: AssistantResponse = {
      intentId: "SALES-COPILOT-01",
      intentCategory: "Sales Outbound & Coaching",
      intentDescription: "AI Sales Intern Outreach & Objection Copilot",
      matchedQuery: query,
      language: "English",
      asOfTimestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      plantScope: plantCode || "All Sectors",
      basis: "B2B Outbound Playbook & High-Converting Script Templates",
      summaryText: salesAnswer,
      metrics: [
        { label: "Target Meeting Rate", value: "18-24%", detail: "When personalized with domain signals" },
        { label: "Recommended InMail Length", value: "< 75 words", detail: "3-4 punchy sentences max" },
        { label: "Average Response Time", value: "< 4 hours", detail: "Fastest response on LinkedIn" },
      ],
      quickChips: [
        "How to handle 'Already have a vendor'?",
        "Write cold InMail for a Logistics CEO",
        "Tips to increase LinkedIn connection accept rate",
        "3-step follow-up for ghosted leads",
        "Pitch script for HR Recruitment Agent",
        "What is our enterprise pricing structure?",
      ],
    };

    const latencyMs = Date.now() - startTime;
    return NextResponse.json({
      success: true,
      data: salesResponse,
      latencyMs,
    });
  } catch (error) {
    console.error("Assistant Query Processing Error:", error);
    return NextResponse.json({ error: "Failed to process query" }, { status: 500 });
  }
}
