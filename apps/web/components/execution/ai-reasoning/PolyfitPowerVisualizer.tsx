"use client";

import React from "react";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type Bar = {
  label: string;
  value: number;
  expected: number;
  actual: number;
};

type PolyfitData = {
  bars: Bar[];
  noiseFlag: boolean;
};

interface PolyfitPowerVisualizerProps {
  data?: PolyfitData;
}

const DEFAULT_DATA: PolyfitData = {
  bars: [
    { label: "A", value: 0.2, expected: 0.22, actual: 0.19 },
    { label: "B", value: 0.45, expected: 0.44, actual: 0.47 },
    { label: "C", value: 0.7, expected: 0.69, actual: 0.73 },
    { label: "D", value: 0.9, expected: 0.88, actual: 0.85 },
  ],
  noiseFlag: false,
};

export function PolyfitPowerVisualizer({ data = DEFAULT_DATA }: PolyfitPowerVisualizerProps) {
  const [tokenInput, setTokenInput] = React.useState("");
  const bar = data.bars.find((b) => b.label === tokenInput);
  const early_variance = data.bars.slice(0, 2);
  const late_variance = data.bars.slice(-2);

  const earlyAvg = early_variance.reduce((s, b) => s + Math.abs(b.expected - b.actual), 0) / early_variance.length;
  const lateAvg = late_variance.reduce((s, b) => s + Math.abs(b.expected - b.actual), 0) / late_variance.length;
  const totalAvg = data.bars.reduce((s, b) => s + Math.abs(b.expected - b.actual), 0) / data.bars.length;

  const status = noiseFlag() ? "noisy" : totalAvg < 0.05 ? "good" : "review";

  function noiseFlag() {
    return earlyAvg < 0.05 && lateAvg > 0.1;
  }

  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-[#00C29A]" />
          <CardTitle className="text-base font-bold text-zinc-100">Polyfit Power Visualizer</CardTitle>
        </div>
        <Badge variant="outline" className={`text-[11px] font-mono ${status === "good" ? "border-emerald-500/30 text-emerald-400 bg-emerald-950/20" : status === "noisy" ? "border-amber-500/30 text-amber-400 bg-amber-950/20" : "border-zinc-700 text-zinc-400 bg-zinc-800/40"}`}>
          {status === "good" ? "good fit" : status === "noisy" ? "likely noise" : "review"}
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="select bar…"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            list="polyfit-bars"
            className="bg-zinc-900 border-zinc-800 text-zinc-100 h-9 text-sm flex-1"
          />
          <datalist id="polyfit-bars">
            {data.bars.map((b) => (
              <option key={b.label} value={b.label} />
            ))}
          </datalist>
          <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 px-3">
            total var {totalAvg.toFixed(3)}
          </Badge>
        </div>

        <div className="space-y-3">
          {data.bars.map((b) => {
            const err = Math.abs(b.expected - b.actual);
            return (
              <div key={b.label} className="flex flex-wrap items-center gap-3 p-2 rounded-md border border-zinc-800/80 bg-zinc-900/80">
                <div className="w-8 shrink-0 text-xs text-zinc-400 font-medium">{b.label}</div>
                <div className="flex-1 h-2 rounded-full bg-zinc-800/60 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-zinc-600"
                    style={{ width: `${b.expected * 100}%` }}
                  />
                  <div
                    className={`h-full rounded-full absolute left-0 top-0 ${err < 0.05 ? "bg-emerald-500" : err < 0.1 ? "bg-amber-500" : "bg-rose-500"}`}
                    style={{ width: `${b.actual * 100}%` }}
                  />
                </div>
                <div className="w-24 shrink-0 text-xs text-right">
                  <div className="text-zinc-400">expected {b.expected.toFixed(2)}</div>
                  <div className="text-zinc-400">actual {b.actual.toFixed(2)}</div>
                  <div className={`font-mono ${err < 0.05 ? "text-emerald-400" : err < 0.1 ? "text-amber-400" : "text-rose-400"}`}>
                    Δ {err.toFixed(2)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
            Early variance {earlyAvg.toFixed(3)}
          </div>
          <div className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
            Late variance {lateAvg.toFixed(3)}
          </div>
          <div className="flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5 text-rose-400" />
            Noise test {noiseFlag() ? "positive" : "negative"}
          </div>
        </div>

        {tokenInput && bar && (
          <div className="p-3 rounded-md bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-400">
            <span className="font-medium text-zinc-300">Focus:</span> {bar.label} — value {bar.value}, expected {bar.expected.toFixed(2)}, actual {bar.actual.toFixed(2)}, error {Math.abs(bar.expected - bar.actual).toFixed(2)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
