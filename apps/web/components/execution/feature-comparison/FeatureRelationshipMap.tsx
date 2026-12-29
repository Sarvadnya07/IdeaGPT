"use client";

import React from "react";
import { GitCompare, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Row = {
  feature: string;
  dependency: string;
  relationship: "positive" | "negative" | "neutral";
  strength: number;
  note?: string;
};

interface FeatureRelationshipMapProps {
  rows?: Row[];
}

export function FeatureRelationshipMap({ rows = [
  { feature: "Plan widget", dependency: "Activity stream", relationship: "positive", strength: 85, note: "Feeds completion state" },
  { feature: "Plan widget", dependency: "Time estimates", relationship: "positive", strength: 70 },
  { feature: "Plan widget", dependency: "Notification settings", relationship: "negative", strength: 30, note: "Can be noisy if overused" },
  { feature: "Activity stream", dependency: "Plan widget", relationship: "neutral", strength: 55 },
  { feature: "Analytics overlay", dependency: "Plan widget", relationship: "positive", strength: 65 },
], }: FeatureRelationshipMapProps) {
  const renderIcon = (type: string) => {
    if (type === "positive") return <ArrowUp className="h-3.5 w-3.5 text-emerald-400" />;
    if (type === "negative") return <ArrowDown className="h-3.5 w-3.5 text-rose-400" />;
    return <Minus className="h-3.5 w-3.5 text-zinc-500" />;
  };

  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-[#00E5FF]" />
          <CardTitle className="text-base font-bold text-zinc-100">Feature Relationship Map</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
          dependency view
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Feature</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Dependency</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Relationship</th>
                <th className="text-right py-2 font-semibold text-zinc-400 uppercase">Strength</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-zinc-800/20">
                  <td className="py-2.5 font-medium text-zinc-200">{r.feature}</td>
                  <td className="py-2.5 text-zinc-300">{r.dependency}</td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1">
                      {renderIcon(r.relationship)}
                      <span className="capitalize text-zinc-300">{r.relationship}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <div className="w-20 h-1.5 rounded-full bg-zinc-800/80 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${r.relationship === "positive" ? "bg-emerald-500" : r.relationship === "negative" ? "bg-rose-500" : "bg-zinc-600"}`}
                          style={{ width: `${r.strength}%` }}
                        />
                      </div>
                      <span className="font-mono text-zinc-300 text-xs">{r.strength}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-zinc-500">{r.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-500 mt-4">
          <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3 text-emerald-400" /> Positive</span>
          <span className="flex items-center gap-1"><ArrowDown className="h-3 w-3 text-rose-400" /> Negative</span>
          <span className="flex items-center gap-1"><Minus className="h-3 w-3 text-zinc-500" /> Neutral</span>
          <span className="flex items-center gap-1 ml-auto text-zinc-400">Strength: higher is stronger relationship</span>
        </div>
      </CardContent>
    </Card>
  );
}
