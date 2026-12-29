"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function DefaultFallbackPricing({ className }: { className?: string }) {
  return (
    <Card className={`border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm overflow-hidden ${className ?? ""}`}>
      <CardHeader className="border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-400" />
            <CardTitle className="text-base font-bold text-zinc-100">Default Fallback: Pricing</CardTitle>
          </div>
          <Badge variant="outline" className="border-amber-500/30 text-amber-400 bg-amber-950/20 text-[11px]">
            fallback response
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <p className="text-sm leading-relaxed text-zinc-300">
          This page is not yet configured with an explicit pricing model. It currently returns a default fallback response
          so the route does not 404 while pricing content is authored.
        </p>

        <div className="p-4 rounded-lg bg-zinc-900/80 border border-zinc-800">
          <div className="text-xs text-zinc-400 font-mono mb-1">Fallback shape</div>
          <div className="text-xs font-mono text-zinc-200 bg-zinc-800 rounded px-3 py-2">
            {JSON.stringify({ status: "fallback", message: "Pricing page is not yet configured." }, null, 2)}
          </div>
        </div>

        <div className="text-[11px] text-zinc-500 leading-relaxed">
          To make this page show real pricing, author the pricing page content and remove the fallback. No billing provider
          is elected by this fallback — it is only a UI-level placeholder.
        </div>
      </CardContent>
    </Card>
  );
}
