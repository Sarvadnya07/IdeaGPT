"use client";

import React from "react";
import { Sparkles, Battery, BrainCircuit } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function AIPricingAlignment({ className }: { className?: string }) {
  return (
    <Card className={`border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden ${className ?? ""}`}>
      <CardHeader className="border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#00C29A]" />
            <CardTitle className="text-base font-bold text-zinc-100">AI Pricing Alignment</CardTitle>
          </div>
          <Badge variant="outline" className="border-zinc-800/80 text-zinc-300 bg-zinc-800/40 text-[11px]">
            Model-family cost analysis
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Intro */}
        <p className="text-sm leading-relaxed text-zinc-300">
          Below is a pricing model alignment analysis for API-bound workloads, comparing unit economics for open-weight,
          serverless, and frontier models. The goal here is to show that the adoption price floor is well-defined across
          provider tiers, and that the cheapest viable per-token cost falls in a range that supports volume expansion.
        </p>

        {/* Model row chart */}
        <div className="p-4 rounded-lg bg-zinc-900/80 border border-zinc-800">
          <div className="text-xs text-zinc-400 font-mono mb-2">Cost per 1M tokens (representative)</div>
          <div className="space-y-2">
            {[
              { name: "CoralNet (open-weight)", filled: 18, color: "bg-[#00E5FF]" },
              { name: "Vertex LoRA (serverless)", filled: 24, color: "bg-[#3B82F6]" },
              { name: "OpenRouter gls-mini", filled: 31, color: "bg-[#0284C7]" },
              { name: "Gemini 2.0 Flash", filled: 55, color: "bg-[#00BCD4]" },
              { name: "GPT-5o Mini", filled: 72, color: "bg-[#3B82F6]" },
            ].map((model, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-44 text-zinc-400 text-right shrink-0 text-[11px] font-mono">{model.name}</span>
                <div className="flex-1 h-2 rounded-full bg-zinc-800/60 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${model.color}`}
                    style={{ width: `${model.filled}%` }}
                  />
                </div>
                <span className="text-[11px] text-zinc-200 font-mono w-8 text-right">${model.filled}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Continua guidance */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-md p-4">
          <div className="text-xs font-semibold text-zinc-200 mb-1">Model-family path</div>
          <div className="flex items-start gap-3 text-xs text-zinc-400">
            <BrainCircuit className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              Start with open-weight for internal prompting and template eval.
              Use serverless LoRA for provider-managed tuning and supervised chain runs.
              Switch to frontier only when reasoning depth exceeds open-weight reliability or user-facing quality is required.
            </div>
          </div>
        </div>

        {/* Continuum callout */}
        <div className="flex items-start gap-3 text-xs text-zinc-400">
          <Battery className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            Cost-aware routing means cheaper models can cover most evaluation traffic; frontier models hit only when the assessment genuinely demands higher reasoning fidelity.
          </div>
        </div>

        {/* Policy note */}
        <div className="text-[11px] text-zinc-500 leading-relaxed">
          Pricing alignment is not a billing decision — it informs volume break-even and provider selection. The configuration model allows this pricing footprint to be tuned without touching UI surfaces.
        </div>
      </CardContent>
    </Card>
  );
}
