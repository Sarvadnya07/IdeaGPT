"use client";

import React from "react";
import { TrendingUp, TrendingDown, Minus, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Bar = {
  label: string;
  before: string;
  after: string;
  delta: number;
};

interface FeatureDeltaChartProps {
  bars?: Bar[];
}

export function FeatureDeltaChart({ bars = [
  { label: "Time to first useful result", before: "8 minutes", after: "6 minutes", delta: -25 },
  { label: "Analysis depth score", before: "3.2/5", after: "3.9/5", delta: 22 },
  { label: "Actionable output rate", before: "48%", after: "71%", delta: 48 },
  { label: "User satisfaction", before: "3.4/5", after: "4.1/5", delta: 21 },
  { label: "Per-session cost", before: "100%", after: "87%", delta: -13 },
], }: FeatureDeltaChartProps) {
  const maxDelta = Math.max(...bars.map((b) => Math.abs(b.delta)));
  const barWidth = (delta: number) => Math.abs(delta) / maxDelta;

  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-[#00E5FF]" />
          <CardTitle className="text-base font-bold text-zinc-100">Feature Delta Chart</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
          delta view
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="space-y-3">
          {bars.map((b, i) => {
            const positive = b.delta > 0;
            const negative = b.delta < 0;
            return (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/80">
                <div className="w-44 shrink-0 text-xs text-zinc-400 font-medium">{b.label}</div>
                <div className="flex-1 flex items-center gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400 w-16 text-right">{b.before}</span>
                    <ArrowRight className="h-3 w-3 text-zinc-600" />
                    <span className="text-zinc-200 w-16">{b.after}</span>
                  </div>
                </div>
                <div className="w-32 flex items-center justify-end gap-1">
                  <div className="h-2 rounded-full bg-zinc-800/80 w-full max-w-[120px]">
                    <div
                      className={`h-full rounded-full ${positive ? "bg-emerald-500" : negative ? "bg-rose-500" : "bg-zinc-600"}`}
                      style={{ width: `${barWidth(b.delta) * 100}%`, float: positive ? "right" : "left" }}
                    />
                  </div>
                  <span className={`text-xs font-mono w-12 text-right ${positive ? "text-emerald-400" : negative ? "text-rose-400" : "text-zinc-500"}`}>
                    {positive ? "+" : ""}{b.delta}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-400" /> Improvement</span>
          <span className="flex items-center gap-1"><TrendingDown className="h-3 w-3 text-rose-400" /> Reduction</span>
          <span className="flex items-center gap-1"><Minus className="h-3 w-3 text-zinc-500" /> No change</span>
          <span className="flex items-center gap-1 ml-auto text-zinc-400">Higher is better for score; lower is better for time/cost</span>
        </div>
      </CardContent>
    </Card>
  );
}
