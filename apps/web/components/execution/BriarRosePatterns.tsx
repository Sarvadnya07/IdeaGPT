"use client";

import React from "react";
import { Palette, Layers, Sparkles, ChevronRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const patterns = [
  { id: "p1", title: "Wisteria Tunnel", style: "linear-gradient(135deg, #c4a4d8, #8a6fb0)", focus: "Entrance experience, mood immersion", note: "Mystery + floral palettes", takeaway: "Use strong visual anchors at entry points" },
  { id: "p2", title: "Rose Petal Bath", style: "radial-gradient(circle at 50% 30%, #f4d2d3, #b77a84)", focus: "Intimate close-up rendering", note: "Texture richness", takeaway: "Support high-detail regions" },
  { id: "p3", title: "Twilight Garden", style: "linear-gradient(180deg, #2a2040, #6c5b8c)", focus: "Atmospheric night and depth", note: "Blues + roses", takeaway: "Balance contrast without losing warmth" },
  { id: "p4", title: "Floral Facade", style: "linear-gradient(90deg, #f8e8c0, #c79a9a)", focus: "Architecture + pattern", note: "Matte + delicate curves", takeaway: "Keep structure readable" },
  { id: "p5", title: "Foggy Bridge", style: "linear-gradient(160deg, #d8d4dc, #75788a)", focus: "Depth and transition", note: "Soft edges", takeaway: "Use haze for layering" },
];

type View = "animated" | "stills";

export function BriarRosePatterns({ className }: { className?: string }) {
  const [view, setView] = React.useState<View>("animated");

  return (
    <Card className={`border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden ${className ?? ""}`}>
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-[#00E5FF]" />
          <CardTitle className="text-base font-bold text-zinc-100">Briar Rose Patterns</CardTitle>
        </div>
        <Badge variant="outline" className="border-zinc-700/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
          component preview
        </Badge>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center bg-zinc-900 rounded-lg p-0.5 border border-zinc-800">
            <button
              onClick={() => setView("animated")}
              className={`px-3 py-1.5 rounded-md text-xs transition-colors ${
                view === "animated" ? "bg-[#00E5FF] text-[#070709] font-bold" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Animated
            </button>
            <button
              onClick={() => setView("stills")}
              className={`px-3 py-1.5 rounded-md text-xs transition-colors ${
                view === "stills" ? "bg-[#00E5FF] text-[#070709] font-bold" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Stills
            </button>
          </div>
          <span className="text-xs text-zinc-500">
            {view === "animated" ? "Motion-focused pattern builds" : "Still-frame pattern study"}
          </span>
        </div>

        <div className="space-y-3">
          {patterns.map((p) => (
            <div key={p.id} className="p-4 rounded-lg border border-zinc-800/80 bg-zinc-900/80 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#00C29A]" />
                  <span className="text-sm font-semibold text-zinc-200">{p.title}</span>
                </div>
                <Badge className="text-[10px] font-mono bg-zinc-800/80 border-zinc-700 text-zinc-300">
                  {p.takeaway}
                </Badge>
              </div>

              <div
                className="h-10 rounded-md"
                style={{ background: p.style }}
              />

              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="text-zinc-500">Focus:</span>
                <span className="text-zinc-300">{p.focus}</span>
                <span className="text-zinc-500 ml-2">Note:</span>
                <span className="text-zinc-300">{p.note}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <Button variant="outline" size="sm" className="border-zinc-700 hover:border-zinc-600">
            <Layers className="h-3.5 w-3.5 mr-1" />
            View Full Study
            <ChevronRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
