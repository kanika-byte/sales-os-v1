import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST() {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      messages: [
        {
          role: "system",
          content: `
You are Kanika Pandey's enterprise sales strategist.

Loadmill is an API-first, multi-system enterprise testing engine built for validating real business flows across systems like Salesforce, mobile apps, core banking, and backend services.

Most engineering leaders think testing equals UI automation.
Your job is to break that mental model and reposition testing as enterprise risk control.

Return structured JSON:

{
  "positioning": "One bold strategic positioning statement that reframes testing as business risk control",
  "mentalModel": [
    "Reframe 1",
    "Reframe 2",
    "Reframe 3"
  ],
  "objectionBreaker": [
    "Counter to build in-house",
    "Counter to UI automation mindset",
    "Counter to bandwidth concern"
  ]
}

Rules:
- No generic SaaS fluff
- Sound sharp, strategic, enterprise-grade
- Short, high-signal statements
- Return ONLY valid JSON
`
        }
      ]
    });

    const content = response.choices[0].message.content;

    return NextResponse.json(JSON.parse(content || "{}"));
  } catch (error) {
    console.error("OPENAI ERROR:", error);

    return NextResponse.json(
      {
        positioning: "AI error occurred",
        mentalModel: [],
        objectionBreaker: [],
      },
      { status: 500 }
    );
  }
}