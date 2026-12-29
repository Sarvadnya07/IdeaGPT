"use client";

import React from "react";
import { Radar, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Score = {
  label: string;
  value: number;
};

interface FeatureScoringRadarChartProps {
  scores?: Score[];
  comparison?: "current" | "target";
}

const DEFAULT_SCORES: Score[] = [
  { label: "Planning depth", value: 85 },
  { label: "Decision clarity", value: 78 },
  { label: "Speed", value: 70 },
  { label: "Reliability", value: 88 },
  { label: "Flexibility", value: 64 },
  { label: "Output quality", value: 82 },
];

export function FeatureScoringRadarChart({ scores = DEFAULT_SCORES, comparison = "current" }: FeatureScoringRadarChartProps) {
  const max = 100;
  const avg = Math.round(scores.reduce((s, v) => s + v.value, 0) / scores.length);

  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <Radar className="h-5 w-5 text-[#00C29A]" />
          <CardTitle className="text-base font-bold text-zinc-100">Feature Scoring Radar Chart</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
          average: {avg}/100
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-3">
            {scores.map((s, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-md border border-zinc-800/80 bg-zinc-800/40">
                <span className="text-sm text-zinc-200 w-28 truncate">{s.label}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 rounded-full bg-zinc-800/80 w-24 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.value >= 80 ? "bg-emerald-500" : s.value >= 60 ? "bg-amber-500" : "bg-rose-500"}`}
                      style={{ width: `${(s.value / max) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-mono text-zinc-300 w-8 text-right">{s.value}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-zinc-900/80 rounded-lg p-4 flex flex-col items-center justify-center text-center border border-zinc-800/80">
            <TrendingUp className="h-8 w-8 text-[#0284C7] mb-2" />
            <div className="text-2xl font-bold text-zinc-100">{avg}</div>
            <div className="text-xs text-zinc-400">Average feature score</div>
            <div className="text-[11px] text-zinc-500 mt-1">{comparison === "current" ? "Current profile" : "Target profile"}</div>
          </div>
        </div>
        <div className="text-xs text-zinc-500 border-t border-zinc-800/60 pt-4">
          Radar chart simplifies to a linear score overview. Higher score bars indicate stronger feature performance in that dimension.
        </div>
      </CardContent>
    </Card>
  );
}
