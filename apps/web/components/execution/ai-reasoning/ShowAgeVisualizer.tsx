"use client";

import React from "react";
import { Clock, ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Bar = {
  query: string;
  ttl: number;
  hits: number;
  rank: number;
  showAge: number;
};

interface ShowAgeVisualizerProps {
  bars?: Bar[];
}

export function ShowAgeVisualizer({ bars = [
  { query: "BlueShip inquiry", ttl: 3600, hits: 1, rank: 3, showAge: 0.22 },
  { query: "BrownSea inquiry", ttl: 1800, hits: 1, rank: 2, showAge: 0.05 },
  { query: "TealLake inquiry", ttl: 7200, hits: 1, rank: 1, showAge: 0.38 },
  { query: "GreenGarden inquiry", ttl: 900, hits: 1, rank: 4, showAge: 0.31 },
], }: ShowAgeVisualizerProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#00C29A]" />
          <CardTitle className="text-base font-bold text-zinc-100">Show Age Visualizer</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-400 bg-zinc-800/40 text-[11px] font-mono">
          percentile view
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="space-y-3">
          {bars.map((b, i) => {
            const barH = `${b.showAge * 100}%`;
            const isTop = b.rank <= 2;
            return (
              <div key={i} className="flex items-center gap-3 p-2 rounded-md border border-zinc-800/80 bg-zinc-900/80">
                <div className="w-32 shrink-0 text-xs text-zinc-400">
                  <span className="text-zinc-300 font-medium">{b.query}</span>
                  <span className="text-zinc-500 ml-1">TTL {Math.round(b.ttl)}s</span>
                </div>
                <div className="flex-1 flex items-center justify-center h-20">
                  <div className="flex flex-col items-center justify-end w-full h-full rounded bg-zinc-800/60 relative">
                    <div
                      className={`absolute bottom-full left-1/2 -translate-x-1/2 w-20 rounded-t ${isTop ? "bg-emerald-500" : "bg-zinc-600"}`}
                      style={{ height: barH, minHeight: b.showAge > 0 ? "2px" : "0" }}
                    />
                    <div className="flex justify-between w-full text-[10px] text-zinc-500 mt-1">
                      <span>showAge {b.showAge.toFixed(2)}</span>
                      <span className="font-mono">rank {b.rank}</span>
                    </div>
                  </div>
                </div>
                <div className="w-20 shrink-0 text-right text-xs">
                  <div className="text-zinc-400 font-mono">{b.hits} hit{b.hits !== 1 ? "s" : ""}</div>
                  <div className={`font-mono ${isTop ? "text-emerald-400" : "text-zinc-400"}`}>
                    {isTop ? (
                      <span className="inline-flex items-center gap-0.5"><ArrowUp className="h-3 w-3" /> top</span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5"><ArrowDown className="h-3 w-3" /></span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-zinc-500 mt-4">
          Bars are sized by showAge percentile. Higher bars indicate older shown results relative to cache validity window.
        </div>
      </CardContent>
    </Card>
  );
}
