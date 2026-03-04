"use client";

import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ResultShape = {
  archetype?: string;
  positioning?: string;
  mentalModelQuestions?: string[];
  objectionDefinition?: string;
  objectionHandlers?: Array<{
    objection: string;
    response: string;
    qualificationSignal: string;
    nextQuestion: string;
  }>;
  commitment?: string;
};

type Option = {
  key: string;
  label: string;
};

function OptionPills({
  title,
  subtitle,
  options,
  selected,
  onToggle,
}: {
  title: string;
  subtitle?: string;
  options: Option[];
  selected: string[];
  onToggle: (label: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div>
        <div className="font-medium">{title}</div>
        {subtitle ? <div className="text-sm text-gray-500">{subtitle}</div> : null}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {options.map((o) => {
          const isOn = selected.includes(o.label);
          return (
            <button
              key={o.key}
              type="button"
              onClick={() => onToggle(o.label)}
              className={[
                "text-left rounded-xl border p-3 transition",
                "bg-gray-100 hover:bg-gray-200",
                isOn ? "border-gray-900" : "border-gray-200",
              ].join(" ")}
            >
              <div className="flex items-start gap-3">
                <div
                  className={[
                    "mt-1 h-4 w-4 rounded-sm border",
                    isOn ? "bg-gray-900 border-gray-900" : "bg-white border-gray-300",
                  ].join(" ")}
                />
                <div className="text-sm text-gray-800">{o.label}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Page() {
  // Discovery selections
  const [breakage, setBreakage] = useState<string[]>([]);
  const [impact, setImpact] = useState<string[]>([]);
  const [frequency, setFrequency] = useState<string>("");
  const [friction, setFriction] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>("");

  // Output
  const [result, setResult] = useState<ResultShape | null>(null);
  const [loading, setLoading] = useState(false);

  const breakageOptions: Option[] = useMemo(
    () => [
      { key: "b1", label: "Manual testing / regression is still dominant" },
      { key: "b2", label: "Flaky UI tests and constant maintenance" },
      { key: "b3", label: "Cross-system end-to-end flows break (multiple apps/services)" },
      { key: "b4", label: "Mobile app testing needs attention" },
      { key: "b5", label: "Backend integrations and service contracts drift" },
      { key: "b6", label: "Test data setup blocks realistic end-to-end tests" },
      { key: "b7", label: "Environment instability slows validation" },
    ],
    []
  );

  const impactOptions: Option[] = useMemo(
    () => [
      { key: "i1", label: "Production incidents or customer-facing defects" },
      { key: "i2", label: "Release delays and last-minute freeze" },
      { key: "i3", label: "Manual reruns and expensive firefighting" },
      { key: "i4", label: "Low confidence to ship without heavy sign-offs" },
      { key: "i5", label: "Escaped bugs across systems (Salesforce, core, services)" },
    ],
    []
  );

  const frictionOptions: Option[] = useMemo(
    () => [
      { key: "f1", label: "Bandwidth and time. Team cannot keep up" },
      { key: "f2", label: "UI automation is too brittle to scale" },
      { key: "f3", label: "Complexity across systems. Ownership is fragmented" },
      { key: "f4", label: "We have an in-house framework / we build internally" },
      { key: "f5", label: "Test data and environments are hard to control" },
      { key: "f6", label: "Priority and incentives. Testing loses to delivery" },
    ],
    []
  );

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    if (list.includes(value)) setter(list.filter((x) => x !== value));
    else setter([...list, value]);
  }

  function clearAll() {
    setBreakage([]);
    setImpact([]);
    setFrequency("");
    setFriction([]);
    setNotes("");
    setResult(null);
  }

  async function runAI() {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/sales-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          breakage,
          impact,
          frequency,
          friction,
          notes,
        }),
      });

      const data = (await res.json()) as ResultShape;
      setResult({
        archetype: data.archetype || "Mixed / Unclear Maturity",
        positioning: data.positioning || "",
        mentalModelQuestions: Array.isArray(data.mentalModelQuestions)
          ? data.mentalModelQuestions
          : [],
        objectionDefinition: data.objectionDefinition || "",
        objectionHandlers: Array.isArray(data.objectionHandlers) ? data.objectionHandlers : [],
        commitment: data.commitment || "",
      });
    } catch (e) {
      setResult({
        archetype: "Mixed / Unclear Maturity",
        positioning: "AI failed. Check API key or server logs.",
        mentalModelQuestions: [],
        objectionDefinition: "",
        objectionHandlers: [],
        commitment: "",
      });
    } finally {
      setLoading(false);
    }
  }

  const isReady =
    breakage.length > 0 && impact.length > 0 && frequency.trim().length > 0 && friction.length > 0;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Loadmill Sales OS</h1>
            <div className="text-sm text-gray-600">
              Discovery first. Positioning next. Break the mental model. Handle objections. Get commitment.
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={clearAll}
              className="rounded-xl"
            >
              Clear Responses
            </Button>

            <Button
              type="button"
              onClick={runAI}
              className="rounded-xl"
              disabled={!isReady || loading}
            >
              {loading ? "Thinking..." : "Generate Sales Output"}
            </Button>
          </div>
        </div>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-6 space-y-6">
            <div className="text-lg font-semibold">1) Discovery</div>

            <OptionPills
              title="Where does testing break?"
              subtitle="Select what is true. Keep it factual."
              options={breakageOptions}
              selected={breakage}
              onToggle={(v) => toggle(breakage, v, setBreakage)}
            />

            <OptionPills
              title="What happens when it breaks?"
              subtitle="This is your business impact."
              options={impactOptions}
              selected={impact}
              onToggle={(v) => toggle(impact, v, setImpact)}
            />

            <div className="space-y-2">
              <div className="font-medium">How often?</div>
              <div className="text-sm text-gray-500">Short answer. Examples: Every sprint. Every release. Weekly.</div>
              <Input
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder="Every sprint"
                className="rounded-xl"
              />
            </div>

            <OptionPills
              title="Why has it not been solved yet?"
              subtitle="This reveals the real blocker. Bandwidth and in-house are key signals."
              options={frictionOptions}
              selected={friction}
              onToggle={(v) => toggle(friction, v, setFriction)}
            />

            <div className="space-y-2">
              <div className="font-medium">Extra notes</div>
              <div className="text-sm text-gray-500">
                Optional. One line only. Example: “They changed now because production incidents spiked.”
              </div>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional"
                className="rounded-xl"
              />
            </div>
          </CardContent>
        </Card>

        {result ? (
          <div className="space-y-6">
            <Card className="rounded-2xl shadow-sm">
              <CardContent className="p-6 space-y-2">
                <div className="text-lg font-semibold">2) Deal Diagnosis</div>
                <div className="text-sm text-gray-600">Archetype</div>
                <div className="text-xl font-bold text-gray-900">
                  {result.archetype || "Mixed / Unclear Maturity"}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardContent className="p-6 space-y-2">
                <div className="text-lg font-semibold">3) Positioning</div>
                <div className="text-sm text-gray-600">Use this as your anchor sentence.</div>
                <div className="text-gray-900">{result.positioning}</div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardContent className="p-6 space-y-3">
                <div className="text-lg font-semibold">4) Mental Model</div>
                <div className="text-sm text-gray-600">
                  Ask these questions to break UI-first thinking and show API orchestration plus hybrid E2E.
                </div>

                <ul className="list-disc pl-6 space-y-2 text-gray-900">
                  {(result.mentalModelQuestions || []).map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardContent className="p-6 space-y-4">
                <div className="text-lg font-semibold">5) Objections</div>

                <div className="space-y-1">
                  <div className="text-sm text-gray-600">Definition</div>
                  <div className="text-gray-900">{result.objectionDefinition}</div>
                </div>

                <div className="space-y-4">
                  {(result.objectionHandlers || []).map((o, idx) => (
                    <div key={idx} className="rounded-xl border border-gray-200 bg-white p-4 space-y-2">
                      <div className="font-medium text-gray-900">{o.objection}</div>
                      <div className="text-sm text-gray-800">{o.response}</div>

                      <div className="text-sm">
                        <div className="text-gray-500">Qualification signal</div>
                        <div className="text-gray-900">{o.qualificationSignal}</div>
                      </div>

                      <div className="text-sm">
                        <div className="text-gray-500">Next question</div>
                        <div className="text-gray-900">{o.nextQuestion}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardContent className="p-6 space-y-2">
                <div className="text-lg font-semibold">6) Commitment</div>
                <div className="text-sm text-gray-600">Trial close</div>
                <div className="text-gray-900 font-medium">{result.commitment}</div>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}