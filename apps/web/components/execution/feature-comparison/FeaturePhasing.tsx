"use client";

import React from "react";
import { GitCompare } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Row = {
  area: string;
  released: boolean;
  planned: boolean;
  notes: string;
};

interface FeaturePhasingProps {
  rows?: Row[];
}

export function FeaturePhasing({ rows = [
  { area: "Core functionality", released: true, planned: false, notes: "Available in current release" },
  { area: "User preferences", released: true, planned: false, notes: "Released with onboarding v2" },
  { area: "Collaboration tools", released: false, planned: true, notes: "Planned for next release" },
  { area: "Enterprise permissions", released: false, planned: true, notes: "Under evaluation" },
], }: FeaturePhasingProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-[#00C29A]" />
          <CardTitle className="text-base font-bold text-zinc-100">Feature Phasing</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
          roadmap
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Area</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Released</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Planned</th>
                <th className="text-left py-2 font-semibold text-zinc-400 uppercase">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-zinc-800/20">
                  <td className="py-2.5 font-medium text-zinc-200">{r.area}</td>
                  <td className="py-2.5">
                    {r.released ? (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">Released</Badge>
                    ) : (
                      <span className="text-zinc-600">—</span>
                    )}
                  </td>
                  <td className="py-2.5">
                    {r.planned ? (
                      <Badge className="bg-[#00E5FF]/15 text-[#00E5FF] border-[#00E5FF]/30">Planned</Badge>
                    ) : (
                      <span className="text-zinc-600">—</span>
                    )}
                  </td>
                  <td className="py-2.5 text-zinc-400">{r.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="text-xs text-zinc-500 mt-4">
          Feature phasing shows what has shipped and what is planned next. Use this as a roadmap summary, not a commitment.
        </div>
      </CardContent>
    </Card>
  );
}
