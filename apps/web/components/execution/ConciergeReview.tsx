"use client";

import React from "react";
import { Code, CheckCircle, Star, MessageCircle, ChevronRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ConciergeReviewProps {
  category?: string;
  recommendation?: string;
}

export const ConciergeReview: React.FC<ConciergeReviewProps> = ({
  category = "Build vs Buy Decision",
  recommendation = "Buy (for now)",
}) => {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 text-zinc-100 shadow-sm">
      <CardHeader className="border-b border-zinc-800/80 bg-zinc-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5 text-[#00C29A]" />
            <CardTitle className="text-base font-bold text-zinc-100">Concierge Review</CardTitle>
          </div>
          <Badge className="bg-[#0284C7]/20 border-[#0284C7]/40 text-[#00E5FF] text-[10px] uppercase font-mono">
            {category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-5">
        {/* Recommendation */}
        <div className="p-4 rounded-lg border border-[#0284C7]/30 bg-[#0284C7]/10 space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-zinc-200">Recommendation</div>
            <Badge className="bg-[#0284C7]/30 border-[#0284C7]/50 text-[#00E5FF] text-[10px] font-mono">
              {recommendation}
            </Badge>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            At this stage, IdeaGPT presents a sufficiently distinct rationale and execution path that the recommended course is to proceed with build.
          </p>
        </div>

        {/* Strengths */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-4 rounded-lg border border-zinc-800/80 bg-zinc-900/60 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <Star className="h-4 w-4 text-emerald-400" />
              Strengths
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Clear fit for $4.2B TAM</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Strong defensibility signals</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Execution-ready milestones</span>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg border border-zinc-800/80 bg-zinc-900/60 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <MessageCircle className="h-4 w-4 text-amber-400" />
              Watch Outs
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <Star className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>Verify market evidence rigorously</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <Star className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>Clarify who pays for infrastructure</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <Star className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>Conclude on full evaluation before build</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action */}
        <div className="flex justify-end">
          <Button variant="outline" size="sm" className="border-zinc-700 hover:border-zinc-600">
            Start Review
            <ChevronRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
