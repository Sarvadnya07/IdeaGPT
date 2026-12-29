"use client";

import React, { useState } from "react";
import { Cloud } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const CloudCostEstimator: React.FC = () => {
  const [mau, setMau] = useState<number>(10000);
  const [reqs, setReqs] = useState<number>(500000);
  const [dbGb, setDbGb] = useState<number>(20);
  const [tokensM, setTokensM] = useState<number>(10);

  // Deterministic multi-cloud pricing
  const aiCost = (tokensM * 0.60).toFixed(2);
  const vercelCost = (20 + (reqs * 0.00005 * 0.15)).toFixed(2);
  const supaCost = (25 + Math.max(0, (dbGb - 8) * 0.125)).toFixed(2);
  const awsCost = (40 + Math.max(35, dbGb * 1.5) + 32).toFixed(2);

  const recommendedTotal = (parseFloat(vercelCost) + parseFloat(supaCost) + parseFloat(aiCost)).toFixed(2);

  return (
    <Card className="border border-border bg-card/60 text-foreground shadow-sm">
      <CardHeader className="border-b border-border/80 bg-card/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-primary" />
            <CardTitle className="text-base font-bold text-foreground">
              Cloud Infrastructure Cost Estimator
            </CardTitle>
          </div>
          <span className="text-[10px] font-mono uppercase bg-secondary text-primary px-2 py-0.5 rounded border border-primary/20">
            Multi-Cloud Estimator
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Scale Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Monthly Active Users (MAU)</label>
            <Input
              type="number"
              value={mau}
              onChange={(e) => setMau(Math.max(100, parseInt(e.target.value) || 0))}
              className="bg-background border-border text-foreground h-9 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">API Requests / Mo</label>
            <Input
              type="number"
              value={reqs}
              onChange={(e) => setReqs(Math.max(1000, parseInt(e.target.value) || 0))}
              className="bg-background border-border text-foreground h-9 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Database Size (GB)</label>
            <Input
              type="number"
              value={dbGb}
              onChange={(e) => setDbGb(Math.max(1, parseInt(e.target.value) || 0))}
              className="bg-background border-border text-foreground h-9 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">AI Tokens (Millions / Mo)</label>
            <Input
              type="number"
              value={tokensM}
              onChange={(e) => setTokensM(Math.max(0, parseInt(e.target.value) || 0))}
              className="bg-background border-border text-foreground h-9 text-sm"
            />
          </div>
        </div>

        {/* Multi-Provider Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-lg bg-background/80 border border-border">
            <div className="text-xs font-semibold text-foreground/85">Vercel (Pro Edge)</div>
            <div className="text-xl font-bold text-foreground mt-1">${vercelCost}<span className="text-xs text-muted-foreground font-normal">/mo</span></div>
            <div className="text-[10px] text-muted-foreground mt-1">Zero-devops frontend hosting</div>
          </div>
          <div className="p-3.5 rounded-lg bg-background/80 border border-border">
            <div className="text-xs font-semibold text-foreground/85">Supabase (PostgreSQL)</div>
            <div className="text-xl font-bold text-foreground mt-1">${supaCost}<span className="text-xs text-muted-foreground font-normal">/mo</span></div>
            <div className="text-[10px] text-muted-foreground mt-1">Managed DB &amp; Connection Pooler</div>
          </div>
          <div className="p-3.5 rounded-lg bg-background/80 border border-border">
            <div className="text-xs font-semibold text-foreground/85">AI Inference Spend</div>
            <div className="text-xl font-bold text-primary mt-1">${aiCost}<span className="text-xs text-muted-foreground font-normal">/mo</span></div>
            <div className="text-[10px] text-muted-foreground mt-1">Blended Groq/Gemini tokens</div>
          </div>
          <div className="p-3.5 rounded-lg bg-background/80 border border-border">
            <div className="text-xs font-semibold text-foreground/85">AWS (ECS + RDS)</div>
            <div className="text-xl font-bold text-muted-foreground mt-1">${awsCost}<span className="text-xs text-muted-foreground font-normal">/mo</span></div>
            <div className="text-[10px] text-muted-foreground mt-1">Full enterprise VPC topology</div>
          </div>
        </div>

        {/* Recommended Total Banner */}
        <div className="p-4 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-primary uppercase tracking-wider">Recommended Lean Modern Stack</div>
            <div className="text-sm text-foreground/90 mt-0.5">Vercel + Supabase Managed PostgreSQL + AI Gateway</div>
          </div>
          <div className="text-2xl font-black text-primary">
            ${recommendedTotal}<span className="text-xs text-muted-foreground font-normal">/mo</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
