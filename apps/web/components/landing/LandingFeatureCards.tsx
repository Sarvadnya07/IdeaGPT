import React from "react";
import Link from "next/link";
import {
  BarChart3,
  Target,
  LayoutGrid,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  GitBranch,
  History,
} from "lucide-react";

export function LandingFeatureCards() {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="lp-section lp-hairline"
    >
      <div className="lp-container">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="lp-eyebrow">Capabilities</p>
            <h2
              id="capabilities-heading"
              className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
            >
              Eight connected capabilities from first evaluation to an executable roadmap.
            </h2>
          </div>
          <span className="self-start sm:self-end rounded border border-slate-400/15 bg-[#111927] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#a3b0c2]">
            Illustrative values
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {/* 01 / SCORING (wide) */}
          <Link
            href="/ai-analysis"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <BarChart3 className="h-4 w-4 text-[#00c29a]" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  01 / SCORING
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                AI Idea Evaluation
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                Deterministic scoring across problem urgency, differentiation, and execution feasibility.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <div>
                <div className="mb-1.5 flex justify-between font-mono text-[11px]">
                  <span className="text-[#a3b0c2]">Problem Urgency</span>
                  <span className="text-[#00c29a]">91/100</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full w-[91%] rounded-full bg-gradient-to-r from-[#00c29a] to-[#00e5ff]" />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between font-mono text-[11px]">
                  <span className="text-[#a3b0c2]">Technical Moat</span>
                  <span className="text-[#00e5ff]">78/100</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#00e5ff] to-[#3b82f6]" />
                </div>
              </div>
            </div>
          </Link>

          {/* 02 / MARKET */}
          <Link
            href="/ai-analysis"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <Target className="h-4 w-4 text-[#00e5ff]" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  02 / MARKET
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                Market &amp; Competitor Analysis
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                Positioning maps, incumbent gaps, and structured market breakdowns.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-400/12 bg-[#0d121c] px-3 py-2 font-mono text-[11px]">
              <span className="text-[#a3b0c2]">White Space</span>
              <span className="font-semibold text-[#00c29a]">High-Signal</span>
            </div>
          </Link>

          {/* 03 / SWOT */}
          <Link
            href="/strategy-lab"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <LayoutGrid className="h-4 w-4 text-[#00c29a]" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  03 / SWOT
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                SWOT Analysis
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                Structured 2×2 matrix with explicit provenance and open assumptions.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] font-bold">
              <div className="rounded-md border border-[#00c29a]/25 bg-[#00c29a]/12 py-1.5 text-center text-[#00c29a]">
                S
              </div>
              <div className="rounded-md border border-slate-400/15 bg-[#0d121c] py-1.5 text-center text-[#a3b0c2]">
                W
              </div>
              <div className="rounded-md border border-[#3b82f6]/25 bg-[#3b82f6]/12 py-1.5 text-center text-[#7dd3fc]">
                O
              </div>
              <div className="rounded-md border border-amber-400/20 bg-amber-400/10 py-1.5 text-center text-amber-300">
                T
              </div>
            </div>
          </Link>

          {/* 04 / RISK */}
          <Link
            href="/strategy-lab"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  04 / RISK
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                Risk Assessment
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                Categorized regulatory, distribution, and technical failure modes.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
              <span className="h-2 rounded-full bg-[#00c29a]" />
              <span className="h-2 rounded-full bg-[#00e5ff]" />
              <span className="h-2 rounded-full bg-amber-400/80" />
            </div>
          </Link>

          {/* 05 / STRATEGY */}
          <Link
            href="/strategy-lab"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <Lightbulb className="h-4 w-4 text-[#00c29a]" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  05 / STRATEGY
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                Strategic Recommendations
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                Actionable Go/Pivot paths, pricing hypotheses, and ICP narrowing.
              </p>
            </div>
            <div>
              <span className="inline-flex items-center rounded-md border border-[#00c29a]/30 bg-[#00c29a]/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#00c29a]">
                Validate First → Pilot
              </span>
            </div>
          </Link>

          {/* 06 / ROADMAP (wide) */}
          <Link
            href="/roadmap"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <TrendingUp className="h-4 w-4 text-[#00e5ff]" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  06 / ROADMAP
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                Business Roadmaps
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                Phased execution timelines with milestones, priorities, and validation gates.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { phase: "PHASE 1", label: "MVP & Design" },
                { phase: "PHASE 2", label: "Pilot Cohort" },
                { phase: "PHASE 3", label: "Scale & GTM" },
              ].map((item) => (
                <div
                  key={item.phase}
                  className="rounded-lg border border-slate-400/12 bg-[#0d121c] px-3 py-2.5"
                >
                  <div className="font-mono text-[9px] uppercase tracking-wider text-[#00e5ff]">
                    {item.phase}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#f8fafc]">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </Link>

          {/* 07 / ARCHITECTURE (wide) */}
          <Link
            href="/architecture"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <GitBranch className="h-4 w-4 text-[#00e5ff]" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  07 / ARCHITECTURE
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                Architecture Visualization
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                System node flows, data pipelines, and recommended stack blueprints.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded-md border border-slate-400/15 bg-[#0d121c] px-2.5 py-1 text-[#f8fafc]">
                Client
              </span>
              <span className="text-[#718096]" aria-hidden="true">→</span>
              <span className="rounded-md border border-[#00c29a]/30 bg-[#00c29a]/10 px-2.5 py-1 text-[#00c29a]">
                AI Gateway
              </span>
              <span className="text-[#718096]" aria-hidden="true">→</span>
              <span className="rounded-md border border-slate-400/15 bg-[#0d121c] px-2.5 py-1 text-[#f8fafc]">
                PostgreSQL
              </span>
            </div>
          </Link>

          {/* 08 / WORKSPACE (wide) */}
          <Link
            href="/reports"
            className="lp-card lp-card-hover flex flex-col justify-between gap-6 p-6 lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <History className="h-4 w-4 text-[#00c29a]" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-wider text-[#718096]">
                  08 / WORKSPACE
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                Project History &amp; Analytics
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                Persistent versioned evaluations, score deltas, and exportable PRDs.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded-md border border-slate-400/15 bg-[#0d121c] px-2.5 py-1 text-[#a3b0c2]">
                v1.0 (72)
              </span>
              <span className="text-[#718096]" aria-hidden="true">→</span>
              <span className="rounded-md border border-[#00c29a]/35 bg-[#00c29a]/12 px-2.5 py-1 font-semibold text-[#00c29a]">
                v2.1 (84)
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
