"use client";

import React from "react";
import { GitCompare, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Row = {
  option: string;
  criterion: string;
  rating: number;
  note?: string;
};

interface FeatureTradeoffMatrixProps {
  rows?: Row[];
}

export function FeatureTradeoffMatrix({ rows = [
  { option: "Option A", criterion: "Cost", rating: 90, note: "Lower cost" },
  { option: "Option A", criterion: "Speed", rating: 60, note: "Slower" },
  { option: "Option B", criterion: "Cost", rating: 50, note: "Higher cost" },
  { option: "Option B", criterion: "Speed", rating: 95, note: "Fast" },
  { option: "Option C", criterion: "Cost", rating: 70 },
  { option: "Option C", criterion: "Speed", rating: 70 },
], }: FeatureTradeoffMatrixProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-[#00C29A]" />
          <CardTitle className="text-base font-bold text-zinc-100">Feature Tradeoff Matrix</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
          tradeoff view
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Option</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Criterion</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Rating</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-zinc-800/20">
                  <td className="py-2.5 font-medium text-zinc-200">{r.option}</td>
                  <td className="py-2.5 text-zinc-300">{r.criterion}</td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1">
                      {r.rating >= 80 ? <ArrowUp className="h-3.5 w-3.5 text-emerald-400" /> : r.rating <= 40 ? <ArrowDown className="h-3.5 w-3.5 text-rose-400" /> : <Minus className="h-3.5 w-3.5 text-zinc-500" />}
                      <span className="font-mono text-zinc-200">{r.rating}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-zinc-500">{r.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-500 mt-4">
          <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3 text-emerald-400" /> Strong</span>
          <span className="flex items-center gap-1"><ArrowDown className="h-3 w-3 text-rose-400" /> Weak</span>
          <span className="flex items-center gap-1"><Minus className="h-3 w-3 text-zinc-500" /> Neutral</span>
        </div>
      </CardContent>
    </Card>
  );
}
