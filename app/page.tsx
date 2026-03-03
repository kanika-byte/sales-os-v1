"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Page() {
  const [breakage, setBreakage] = useState("");
  const [impact, setImpact] = useState("");
  const [frequency, setFrequency] = useState("");
  const [friction, setFriction] = useState("");

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function runAI() {
    try {
      setLoading(true);
      setResult(null);

      const res = await fetch("/api/sales-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          breakage,
          impact,
          frequency,
          friction,
        }),
      });

      const data = await res.json();
      console.log("AI RESPONSE:", data);
      setResult(data);
    } catch (err) {
      console.error("FETCH ERROR:", err);
      setResult({ error: "Something failed" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <div className="max-w-4xl mx-auto space-y-6">

        <h1 className="text-3xl font-bold">
          Loadmill Sales OS
        </h1>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-6 space-y-4">

            <div>
              <label className="font-medium">
                1. Where does testing break?
              </label>
              <Textarea
                value={breakage}
                onChange={(e) => setBreakage(e.target.value)}
                placeholder="Cross-system flows, API mismatch, flaky UI"
              />
            </div>

            <div>
              <label className="font-medium">
                2. What happens when it breaks?
              </label>
              <Textarea
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
                placeholder="Production incident, regression risk, delay"
              />
            </div>

            <div>
              <label className="font-medium">
                3. How often does this happen?
              </label>
              <Input
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder="Every release, every sprint"
              />
            </div>

            <div>
              <label className="font-medium">
                4. Why is it not solved?
              </label>
              <Input
                value={friction}
                onChange={(e) => setFriction(e.target.value)}
                placeholder="Bandwidth, complexity, ownership gap"
              />
            </div>

            <Button onClick={runAI} className="rounded-xl">
              {loading ? "Thinking..." : "Generate Positioning"}
            </Button>

          </CardContent>
        </Card>

        {result && (
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-6 space-y-6">

              {result.positioning && (
                <div>
                  <h2 className="font-semibold text-lg">
                    Positioning Anchor
                  </h2>
                  <p>{result.positioning}</p>
                </div>
              )}

              {Array.isArray(result.mentalModel) && (
                <div>
                  <h2 className="font-semibold text-lg">
                    Mental Model Reframe
                  </h2>
                  <ul className="list-disc pl-6 space-y-2">
                    {result.mentalModel.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {Array.isArray(result.objectionBreaker) && (
                <div>
                  <h2 className="font-semibold text-lg">
                    Objection Breakers
                  </h2>
                  <ul className="list-disc pl-6 space-y-2">
                    {result.objectionBreaker.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
}