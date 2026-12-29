"use client";

import React from "react";
import { GitCompare, Circle, CircleCheck, CircleAlert } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface VersionMetric {
  metric: string;
  before: number;
  after: number;
  direction: "up" | "down" | "same";
}

export interface ComparisonRow {
  category: string;
  version_a: string;
  version_b: string;
  delta: number;
  metric_instances: number;
  evaluation_quality_score?: number;
  status: "CANDIDATE_GATEWAY" | "OUTPERFORMING" | "UNDERPERFORMING" | "TIED" | "UNSTABLE";
  metrics?: VersionMetric[];
}

interface VersionHistoryComparisonProps {
  rows?: ComparisonRow[];
  scanStart?: string;
  scanEnd?: string;
}

const statusIcon = {
  CANDIDATE_GATEWAY: (_i: React.ReactNode) => <Circle className="h-2.5 w-2.5 text-zinc-400" />,
  OUTPERFORMING: (_i: React.ReactNode) => <CircleCheck className="h-2.5 w-2.5 text-emerald-400" />,
  UNDERPERFORMING: (_i: React.ReactNode) => <CircleAlert className="h-2.5 w-2.5 text-amber-400" />,
  TIED: (_i: React.ReactNode) => <Circle className="h-2.5 w-2.5 text-slate-400" />,
  UNSTABLE: (_i: React.ReactNode) => <CircleAlert className="h-2.5 w-2.5 text-red-400" />,
};

export const VersionHistoryComparison: React.FC<VersionHistoryComparisonProps> = ({
  rows = [
    {
      category: "Research Depth",
      version_a: "Basic Search",
      version_b: "Advanced RAG",
      delta: 27.4,
      metric_instances: 4,
      status: "OUTPERFORMING",
      metrics: [
        { metric: "Config-driven suggestions", before: 61, after: 85, direction: "up" },
        { metric: "Reflection surface", before: 55, after: 76, direction: "up" },
      ],
    },
    {
      category: "Reasoning Quality",
      version_a: "Single-Pass",
      version_b: "Multi-Step Chain",
      delta: 14.9,
      metric_instances: 3,
      status: "OUTPERFORMING",
      metrics: [
        { metric: "Loop closure", before: 74, after: 88, direction: "up" },
        { metric: "Intermediate tool call clarity", before: 62, after: 79, direction: "up" },
        { metric: "Evaluation guardrails", before: 71, after: 80, direction: "up" },
      ],
    },
    {
      category: "Routing Accuracy",
      version_a: "Single-Model",
      version_b: "Multi-Provider Router",
      delta: 18.3,
      metric_instances: 2,
      status: "OUTPERFORMING",
      metrics: [
        { metric: "Provider selection fit", before: 68, after: 87, direction: "up" },
        { metric: "Fallback threshold", before: 63, after: 79, direction: "up" },
      ],
    },
    {
      category: "Scalability",
      version_a: "Cached Workspace",
      version_b: "Incremental Resolver",
      delta: 9.6,
      metric_instances: 2,
      status: "TIED",
      metrics: [
        { metric: "Startup time", before: 51, after: 56, direction: "up" },
        { metric: "Background task ordering", before: 64, after: 67, direction: "up" },
      ],
    },
  ],
  scanStart = "2025-09-09T14:00:00Z",
  scanEnd = "2025-09-09T15:20:00Z",
}) => {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-3 px-4">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-[#00C29A]" />
          <CardTitle className="text-sm font-semibold text-zinc-100">
            Version History Comparison
          </CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700 text-zinc-400 bg-zinc-800/40 text-[11px] font-mono">
          {scanStart.slice(0, 10)} &rarr; {scanEnd.slice(0, 10)}
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Summary */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">Scan range: <span className="text-zinc-300 font-mono">{scanStart} → {scanEnd}</span></span>
          <span className="flex items-center gap-1.5">Version comparisons: <span className="text-zinc-300">{rows.length}</span></span>
        </div>

        {/* Rows */}
        <div className="space-y-2">
          {rows.map((row, idx) => {
            const _scoreCurrent = row.metrics?.[0]?.before ?? row.metrics?.[0]?.before ?? "N/A";
            const _scoreTarget = row.metrics?.[0]?.after ?? row.metrics?.[0]?.after ?? "N/A";

            return (
              <div key={idx} className="p-4 rounded-lg border border-zinc-800/80 bg-zinc-900/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-2">
                    {statusIcon[row.status]?.(null)}
                    <div className="text-sm font-semibold text-zinc-100">{row.category}</div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[11px] uppercase font-mono ${
                      row.status === "OUTPERFORMING"
                        ? "border-emerald-500/30 text-emerald-400 bg-emerald-950/20"
                        : row.status === "UNDERPERFORMING"
                          ? "border-amber-500/30 text-amber-400 bg-amber-950/20"
                          : row.status === "CANDIDATE_GATEWAY"
                            ? "border-zinc-700 text-zinc-400 bg-zinc-800/40"
                            : row.status === "TIED"
                              ? "border-slate-500/30 text-slate-400 bg-slate-950/20"
                              : "border-red-500/30 text-red-400 bg-red-950/20"
                    }`}
                  >
                    {row.status.replace(/_/g, " ")}
                  </Badge>
                </div>

                <div className="flex items-center justify-between border-b border-zinc-800/60 py-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400">BEFORE</span>
                    <span className="text-zinc-300 font-bold">{row.version_a}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400">AFTER</span>
                    <span className="text-zinc-300 font-bold">{row.version_b}</span>
                  </div>
                </div>

                {/* Delta badge */}
                <div className="flex items-center justify-between">
                  <div className="text-[11px] text-zinc-500">
                    Delta: <span className={`font-mono ${row.delta > 0 ? "text-emerald-400" : row.delta < 0 ? "text-red-400" : "text-zinc-300"}`}>
                      {row.delta > 0 ? "+" : ""}{row.delta}%
                    </span>
                  </div>
                  <Badge variant="outline" className="border-zinc-700 text-zinc-400 bg-zinc-800/40 text-[10px] font-mono">
                    {row.metric_instances} metric instances
                  </Badge>
                </div>

                {/* Metric mini list */}
                {row.metrics && row.metrics.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 text-[11px] border-t border-zinc-800/60">
                    {row.metrics.map((m, _i) => (
                      <div key={_i} className="p-2 bg-zinc-800/40 rounded border border-zinc-800/60">
                        <div className="text-zinc-400">{m.metric}</div>
                        <div className="flex justify-between mt-1">
                          <span className="text-zinc-300 font-medium">{m.before}</span>
                          <span className="text-zinc-300 font-medium">{m.after}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
