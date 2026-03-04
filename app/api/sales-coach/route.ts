import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type Payload = {
  breakage: string[];
  impact: string[];
  frequency: string;
  friction: string[];
  notes?: string;
};

function computeArchetype(input: Payload): {
  archetype: string;
  reasoning: string[];
} {
  const b = new Set((input.breakage || []).map((x) => x.toLowerCase()));
  const f = new Set((input.friction || []).map((x) => x.toLowerCase()));

  let scoreManual = 0;
  let scoreUIHeavy = 0;
  let scoreApiAware = 0;
  let scoreInHouse = 0;

  const reasoning: string[] = [];

  // Breakage signals
  if ([...b].some((x) => x.includes("manual"))) {
    scoreManual += 3;
    reasoning.push("Manual regression is still dominant.");
  }
  if ([...b].some((x) => x.includes("flaky ui") || x.includes("ui automation"))) {
    scoreUIHeavy += 3;
    reasoning.push("UI automation brittleness is a visible pain.");
  }
  if ([...b].some((x) => x.includes("cross-system") || x.includes("multi-system"))) {
    scoreApiAware += 2;
    reasoning.push("Cross-system business flows are the core breakage point.");
  }
  if ([...b].some((x) => x.includes("mobile") || x.includes("backend"))) {
    scoreApiAware += 2;
    reasoning.push("Mobile and backend flows need attention beyond UI.");
  }
  if ([...b].some((x) => x.includes("test data") || x.includes("environment"))) {
    scoreApiAware += 1;
    reasoning.push("Data and environment orchestration is part of the challenge.");
  }

  // Friction signals
  if ([...f].some((x) => x.includes("bandwidth") || x.includes("time"))) {
    scoreManual += 1;
    scoreUIHeavy += 1;
    reasoning.push("Bandwidth constraint is blocking scale.");
  }
  if ([...f].some((x) => x.includes("in-house") || x.includes("build") || x.includes("internal framework"))) {
    scoreInHouse += 4;
    reasoning.push("They have an in-house framework or internal build bias.");
  }
  if ([...f].some((x) => x.includes("complex") || x.includes("complexity"))) {
    scoreApiAware += 1;
    reasoning.push("System complexity is the blocker, not scripting.");
  }

  // Choose archetype
  const scores = [
    { name: "Manual-Heavy Testing Organization", v: scoreManual },
    { name: "UI-Heavy Automation Organization", v: scoreUIHeavy },
    { name: "API-Aware Multi-System Engineering Team", v: scoreApiAware },
    { name: "In-House Framework Organization", v: scoreInHouse },
  ].sort((a, b2) => b2.v - a.v);

  const archetype = scores[0].v === 0 ? "Mixed / Unclear Maturity" : scores[0].name;

  if (archetype === "Mixed / Unclear Maturity") {
    reasoning.push("Signals are mixed. Treat as discovery-first until clarified.");
  }

  return { archetype, reasoning };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Payload;

    const breakage = body.breakage || [];
    const impact = body.impact || [];
    const frequency = body.frequency || "";
    const friction = body.friction || [];
    const notes = body.notes || "";

    const { archetype, reasoning } = computeArchetype(body);

    const system = `
You are Kanika Pandey's enterprise sales strategist.

NON-NEGOTIABLE CONTEXT ABOUT LOADMILL:
- Loadmill is NOT a generic UI automation tool.
- Loadmill is API-first and built to validate complex business flows across multiple systems (Salesforce, core platforms, mobile, desktop, backend services).
- The right model is HYBRID end-to-end testing:
  - Orchestrate at the API layer for stability, speed, and coverage.
  - Use UI only where it adds unique value (visual checks, last-mile validations).
- UI-heavy E2E suites are expensive and brittle. The goal is release confidence, not more scripts.
- Loadmill can generate tests from real flows/traffic, orchestrate multi-step scenarios, and reduce maintenance using AI.
- Speak like a sharp enterprise CRO. Short, high signal. No fluffy SaaS marketing.

TASK:
Given discovery inputs, produce challenger-style positioning and questions that break the “testing = UI automation” mental model.
Also handle objections and qualify the opportunity.

Return ONLY valid JSON with this exact shape:

{
  "archetype": "string",
  "positioning": "string",
  "mentalModelQuestions": ["q1", "q2", "q3", "q4"],
  "objectionDefinition": "string",
  "objectionHandlers": [
    {
      "objection": "string",
      "response": "string",
      "qualificationSignal": "string",
      "nextQuestion": "string"
    }
  ],
  "commitment": "string"
}

Rules:
- Positioning must reference API-first + hybrid end-to-end + multi-system flows.
- Mental model questions must be SIMPLE and SE-friendly.
- If friction includes bandwidth, include a “why now” angle.
- If friction includes in-house, call out change velocity and maintenance drag.
- Keep it crisp. No paragraphs longer than 2 sentences.
`;

    const user = `
DISCOVERY INPUTS
1) Where does testing break?
- ${breakage.join("\n- ") || "(none provided)"}

2) What happens when it breaks?
- ${impact.join("\n- ") || "(none provided)"}

3) How often?
- ${frequency || "(none provided)"}

4) Why has it not been solved yet?
- ${friction.join("\n- ") || "(none provided)"}

Extra notes:
${notes || "(none)"}

INTERNAL DIAGNOSIS (computed)
Deal Diagnosis (archetype): ${archetype}
Signals:
- ${reasoning.join("\n- ") || "(none)"}

Now generate the JSON.
`;

    // Prefer strict JSON output if supported
    let content: string | null | undefined = null;

    try {
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: system.trim() },
          { role: "user", content: user.trim() },
        ],
        temperature: 0.5,
        response_format: { type: "json_object" } as any,
      });

      content = response.choices?.[0]?.message?.content;
    } catch (e) {
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: system.trim() },
          { role: "user", content: user.trim() },
        ],
        temperature: 0.5,
      });

      content = response.choices?.[0]?.message?.content;
    }

    let parsed: any = {};
    try {
      parsed = JSON.parse(content || "{}");
    } catch {
      parsed = {};
    }

    // Hard safety defaults so UI never crashes
    const safe = {
      archetype: parsed.archetype || archetype,
      positioning:
        parsed.positioning ||
        "Your risk is not UI automation coverage. Your risk is unvalidated business flows across systems. Loadmill orchestrates those flows API-first, uses UI only when it matters, and gives stable end-to-end confidence without UI maintenance drag.",
      mentalModelQuestions: Array.isArray(parsed.mentalModelQuestions)
        ? parsed.mentalModelQuestions
        : [],
      objectionDefinition:
        parsed.objectionDefinition ||
        "An objection is the real reason a buyer hesitates to commit. It is usually about risk, effort, control, or priority, not price.",
      objectionHandlers: Array.isArray(parsed.objectionHandlers)
        ? parsed.objectionHandlers
        : [],
      commitment:
        parsed.commitment ||
        "If we can validate your critical flows with an API-first plus UI-where-needed approach without increasing maintenance, would it be worth going deeper?",
    };

    return NextResponse.json(safe);
  } catch (error) {
    console.error("OPENAI ERROR:", error);
    return NextResponse.json({
      archetype: "Mixed / Unclear Maturity",
      positioning:
        "AI error occurred. Check OPENAI_API_KEY and OpenAI billing or project permissions.",
      mentalModelQuestions: [],
      objectionDefinition:
        "An objection is the real reason a buyer hesitates to commit.",
      objectionHandlers: [],
      commitment:
        "If we can validate your critical flows without increasing maintenance, would it be worth going deeper?",
    });
  }
}