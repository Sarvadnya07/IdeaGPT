"use client";

import React from "react";
import { GitCompare, ArrowRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Row = {
  key: string;
  STM0_reading: number;
};

type STMConfig = {
  top: number;
  bottom: number;
};

interface STMVisualizerProps {
  rows?: Row[];
  config?: STMConfig;
}

const DEFAULT_CONFIG: STMConfig = { top: 1, bottom: -1 };
const DEFAULT_ROWS: Row[] = [
  { key: "token-a", STM0_reading: 0.74 },
  { key: "token-b", STM0_reading: 0.31 },
  { key: "token-c", STM0_reading: -0.12 },
  { key: "token-d", STM0_reading: -0.68 },
  { key: "token-e", STM0_reading: -1.21 },
];

function colorFromReading(reading: number, cfg: STMConfig) {
  if (reading >= cfg.top) return "border-emerald-500/40 text-emerald-400 bg-emerald-950/20";
  if (reading <= cfg.bottom) return "border-rose-500/40 text-rose-400 bg-rose-950/20";
  return "border-zinc-600 text-zinc-400 bg-zinc-850/60";
}

export function STMVisualizer({ rows = DEFAULT_ROWS, config = DEFAULT_CONFIG }: STMVisualizerProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden">
      <CardHeader className="border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-[#00E5FF]" />
            <CardTitle className="text-base font-bold text-zinc-100">STM Visualizer</CardTitle>
          </div>
          <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px] font-mono">
            top {config.top} / bottom {config.bottom}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-900/80">
              <TableHead className="text-left text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                Key
              </TableHead>
              <TableHead className="text-left text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                STM0 Reading
              </TableHead>
              <TableHead className="text-left text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                Band
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.key} className="border-t border-zinc-800/80 hover:bg-zinc-800/20">
                <TableCell className="text-sm text-zinc-200 font-mono">{row.key}</TableCell>
                <TableCell className="text-sm font-mono text-zinc-200">{row.STM0_reading.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge className={colorFromReading(row.STM0_reading, config)}>
                    {row.STM0_reading >= config.top
                      ? "TOP"
                      : row.STM0_reading <= config.bottom
                        ? "BOTTOM"
                        : "MIDDLE"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="text-xs text-zinc-500 border-t border-zinc-800/60 pt-4">
          <div className="flex items-center gap-1.5 mb-1">
            <ArrowRight className="h-3.5 w-3.5" /> Top band &ge; {config.top}; bottom band &le; {config.bottom}
          </div>
          STM visualizer with configurable band thresholds. Top and bottom readings are visually distinct, middle values are neutralized.
        </div>
      </CardContent>
    </Card>
  );
}
