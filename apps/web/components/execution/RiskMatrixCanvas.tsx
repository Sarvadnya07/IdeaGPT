"use client";

import React from "react";
import { Flag, ShieldAlert } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type RiskItem = {
  id: string;
  title: string;
  likelihood: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  currentMitigation: string;
};

interface RiskMatrixCanvasProps {
  risks?: RiskItem[];
  totalRisks?: number;
}

function riskColor(score: number) {
  if (score >= 16) return "text-rose-400 border-rose-500/30 bg-rose-950/20";
  if (score >= 9) return "text-amber-400 border-amber-500/30 bg-amber-950/20";
  if (score >= 4) return "text-sky-400 border-sky-500/30 bg-sky-950/20";
  return "text-emerald-400 border-emerald-500/30 bg-emerald-950/20";
}

function ratingLabel(score: number) {
  if (score >= 16) return "Critical";
  if (score >= 9) return "High";
  if (score >= 4) return "Moderate";
  return "Low";
}

export const RiskMatrixCanvas: React.FC<RiskMatrixCanvasProps> = ({
  risks = [
    { id: "r1", title: "Data exposure through misconfigured API gateway", likelihood: 3, impact: 4, currentMitigation: "API key scoped, no admin credentials in client bundle" },
    { id: "r2", title: "Model output not audited in regulated use cases", likelihood: 2, impact: 5, currentMitigation: "Human review gate before production export; audit log retained" },
    { id: "r3", title: "Prompt injection via user-supplied content", likelihood: 3, impact: 3, currentMitigation: "Input sanitization + output classification heuristics" },
    { id: "r4", title: "Dependency vulnerability in AI routing layer", likelihood: 2, impact: 3, currentMitigation: "Pinned versions; provider-side hardening documentation in review" },
  ],
}) => {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            <CardTitle className="text-base font-bold text-zinc-100">Risk Matrix Canvas</CardTitle>
          </div>
          <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px] font-mono">
            {risks.length} tracked
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Two-column risk visualization (likelihood vs impact) */}
        <div className="flex gap-6">
          {/* Likelihood axis (1–5) */}
          <div className="flex flex-col">
            <div className="text-xs text-zinc-500 font-medium mb-2">Likelihood →</div>
            <div className="flex flex-col-reverse gap-1.5">
              {[1, 2, 3, 4, 5].map((l) => (
                <div
                  key={l}
                  className="flex items-center justify-between text-xs py-1 px-2 rounded border border-zinc-800/80 bg-zinc-900/40"
                >
                  <span className="text-zinc-500 w-4">{l}</span>
                  <span className="text-zinc-400">
                    {l === 1
                      ? "Rare"
                      : l === 2
                        ? "Unlikely"
                        : l === 3
                          ? "Possible"
                          : l === 4
                            ? "Likely"
                            : "Almost Certain"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Risk items placed by likelihood/impact on a visual scale */}
          <div className="flex-1 grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((impact) => (
              <div
                key={impact}
                className="flex flex-col gap-1.5"
              >
                {[1, 2, 3, 4, 5].map((likelihood) => {
                  const item = risks.find(
                    (r) => r.likelihood === likelihood && r.impact === impact,
                  );
                  const score = likelihood * impact;
                  return (
                    <div
                      key={`${impact}-${likelihood}`}
                      className="aspect-square rounded bg-zinc-900/40 border border-zinc-800/80 flex items-center justify-center text-[10px] font-mono"
                    >
                      {item ? (
                        <div className={`flex flex-col items-center gap-0.5 ${riskColor(score)}`}>
                          <Flag className="h-3 w-3" />
                          <span className="leading-none">{item.title.slice(0, 12)}…</span>
                        </div>
                      ) : (
                        <span className="text-zinc-700">—</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Impact axis */}
        <div className="flex justify-center gap-1.5">
          {[1, 2, 3, 4, 5].map((impact) => (
            <div
              key={impact}
              className="text-xs text-zinc-500 font-medium px-1 py-2 text-center"
            >
              {impact === 1
                ? "Negligible"
                : impact === 2
                  ? "Minor"
                  : impact === 3
                    ? "Moderate"
                    : impact === 4
                      ? "Major"
                      : "Severe"}
            </div>
          ))}
        </div>

        {/* Risk register */}
        <div className="space-y-2">
          {risks.map((r) => {
            const score = r.likelihood * r.impact;
            return (
              <div key={r.id} className="p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded border ${riskColor(score)}`}>
                      {ratingLabel(score)}
                    </span>
                    <span className="text-sm text-zinc-200 truncate">{r.title}</span>
                  </div>
                  <div className="text-xs text-zinc-500 font-mono shrink-0">
                    L{r.likelihood} × I{r.impact} = {score}
                  </div>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  <span className="text-zinc-500">Current mitigation:</span> {r.currentMitigation}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          <Button variant="outline" size="sm" className="border-zinc-700 hover:border-zinc-600 text-zinc-200">
            <ShieldAlert className="h-3.5 w-3.5 mr-1" />
            Add Risk
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
