"use client";

import React from "react";
import { GitCompare, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Row = {
  category: string;
  item: string;
  before: string;
  after: string;
  delta: number;
};

interface FeatureBuySellCompareProps {
  rows?: Row[];
}

export function FeatureBuySellCompare({ rows = [
  { category: "User experience", item: "Workflow clarity", before: "Hard to see next step", after: "Clear task path", delta: 9 },
  { category: "Time to value", item: "Time to first result", before: "Higher wait", after: "Better pathing", delta: 7 },
  { category: "Reliability", item: "Path consistency", before: "Inconsistent routing", after: "Predictable flow", delta: 8 },
  { category: "Quality", item: "Output usefulness", before: "Variable", after: "More actionable", delta: 6 },
  { category: "Cost", item: "Behind-the-scenes spend", before: "Higher", after: "Lower", delta: 4 },
], }: FeatureBuySellCompareProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-[#00C29A]" />
          <CardTitle className="text-base font-bold text-zinc-100">Feature Buy/Sell Compare</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
          feature impact
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Category</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Feature</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Buy (Before)</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Sell (After)</th>
                <th className="text-right py-2 font-semibold text-zinc-400 uppercase">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-zinc-800/20">
                  <td className="py-2.5 font-medium text-zinc-200">{r.category}</td>
                  <td className="py-2.5 text-zinc-300">{r.item}</td>
                  <td className="py-2.5 text-zinc-400">{r.before}</td>
                  <td className="py-2.5 text-zinc-200">{r.after}</td>
                  <td className="py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <span className="text-emerald-400 font-mono text-xs">+{r.delta}</span>
                      <ArrowUp className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-500 mt-4">
          <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3 text-emerald-400" /> Positive delta</span>
          <span className="flex items-center gap-1"><ArrowDown className="h-3 w-3 text-rose-400" /> Negative delta</span>
          <span className="flex items-center gap-1"><Minus className="h-3 w-3 text-zinc-500" /> Neutral</span>
        </div>
      </CardContent>
    </Card>
  );
}
