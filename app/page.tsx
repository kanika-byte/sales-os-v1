"use client";

import { useState } from "react";

export default function LoadmillSalesOS() {
  const [breakage, setBreakage] = useState("");
  const [impact, setImpact] = useState("");
  const [frequency, setFrequency] = useState("");
  const [friction, setFriction] = useState("");
  const [objection, setObjection] = useState("");
  const [committed, setCommitted] = useState(false);

  const showPositioning = breakage.length > 3;

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Loadmill Sales OS</h1>
          <p className="text-gray-500 mt-2">
            Structured discovery → positioning → mental shift → commitment
          </p>
        </div>

        {/* Stage 1 */}
        <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
          <h2 className="text-xl font-semibold">Stage 1 – Discovery</h2>

          <div>
            <label className="font-medium">1. Where does testing break?</label>
            <textarea
              className="w-full mt-2 p-3 border rounded-lg"
              value={breakage}
              onChange={(e) => setBreakage(e.target.value)}
            />
            <div className="text-xs text-gray-400 mt-2 space-y-1">
              <div>• Flaky UI automation</div>
              <div>• API orchestration gaps</div>
              <div>• Manual regression only</div>
              <div>• Mobile + backend mismatch</div>
              <div>• Load / scale uncertainty</div>
            </div>
          </div>

          <div>
            <label className="font-medium">2. What happens when it breaks?</label>
            <textarea
              className="w-full mt-2 p-3 border rounded-lg"
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
            />
          </div>

          <div>
            <label className="font-medium">3. How often does it happen?</label>
            <input
              className="w-full mt-2 p-3 border rounded-lg"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
            />
          </div>

          <div>
            <label className="font-medium">4. Why hasn’t it been solved?</label>
            <input
              className="w-full mt-2 p-3 border rounded-lg"
              value={friction}
              onChange={(e) => setFriction(e.target.value)}
            />
          </div>
        </div>

        {/* Stage 2 – Positioning */}
        {showPositioning && (
          <div className="bg-blue-600 text-white p-6 rounded-xl shadow-md space-y-3">
            <h2 className="text-xl font-semibold">Stage 2 – Positioning</h2>

            <p>
              You mentioned your biggest gap is <b>{breakage}</b>,
              which leads to <b> {impact}</b>,
              happening <b> {frequency}</b>.
            </p>

            <p>
              Loadmill validates full business flows across services.
              We use APIs as the backbone and add UI where it truly adds value.
            </p>
          </div>
        )}

        {/* Stage 3 – Mental Model Shift */}
        {showPositioning && (
          <div className="bg-white p-6 rounded-xl shadow-md space-y-3">
            <h2 className="text-xl font-semibold">Stage 3 – Shift the Model</h2>

            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>Where does this flow actually execute — browser or services?</li>
              <li>Who validates orchestration across systems?</li>
              <li>Are you testing screens or full business journeys?</li>
              <li>What gives you confidence in the end-to-end transaction?</li>
            </ul>
          </div>
        )}

        {/* Stage 4 – Objection */}
        {showPositioning && (
          <div className="bg-white p-6 rounded-xl shadow-md space-y-3">
            <h2 className="text-xl font-semibold">Stage 4 – Objection</h2>

            <textarea
              className="w-full p-3 border rounded-lg"
              placeholder="Customer objection..."
              value={objection}
              onChange={(e) => setObjection(e.target.value)}
            />

            {objection.toLowerCase().includes("frontend") && (
              <div className="bg-red-100 p-4 rounded-lg text-sm">
                <ul className="list-disc pl-5 space-y-2">
                  <li>If logic is in the frontend, what services support it?</li>
                  <li>Where is state consistency enforced?</li>
                  <li>Is rendering being tested, or orchestration?</li>
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Commitment */}
        {showPositioning && (
          <div className="bg-gray-900 text-white p-6 rounded-xl shadow-md space-y-4">
            <h2 className="text-xl font-semibold">Stage 5 – Commitment</h2>

            <p>
              If we can validate those business flows without increasing maintenance,
              would it be worth going deeper?
            </p>

            <button
              className="bg-green-500 px-4 py-2 rounded-lg font-semibold"
              onClick={() => setCommitted(true)}
            >
              Customer Confirmed
            </button>
          </div>
        )}

        {/* Next Steps */}
        {committed && (
          <div className="bg-green-100 p-6 rounded-xl shadow-md space-y-3">
            <h2 className="text-xl font-semibold">Next Steps</h2>

            <ul className="list-disc pl-5 space-y-2">
              <li>Send tailored deck</li>
              <li>Request APK / system access</li>
              <li>Schedule technical deep dive</li>
              <li>Define POC scope & owner</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}