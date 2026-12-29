"use client";

import React from "react";
import Link from "next/link";
import {
  Compass,
  BarChart3,
  Users2,
  Shield,
  ShieldAlert,
  Lightbulb,
  Map,
  Layers,
  ArrowRight,
  FileText,
  Presentation,
  Cpu,
  GitCompare,
  FileCheck,
} from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

type BentoAccent = "teal" | "cyan" | "blue" | "amber";

type BentoCard = {
  title: string;
  desc: string;
  href: string;
  ctaLabel: string;
  accent: BentoAccent;
  icon: React.ComponentType<{ className?: string }>;
};

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Compass,
  BarChart3,
  Users2,
  Shield,
  ShieldAlert,
  Lightbulb,
  Map,
  Layers,
  ArrowRight,
  FileText,
  Presentation,
  Cpu,
  GitCompare,
  FileCheck,
};

const bento: BentoCard[] = [
  {
    title: "AI Idea Evaluation",
    desc: "Score concepts on demand, urgency, and feasibility with a transparent rubric.",
    href: "/ai-analysis",
    ctaLabel: "Analytics",
    accent: "teal",
    icon: Compass,
  },
  {
    title: "Market Opportunity",
    desc: "Map target segments, market size, and incumbent gaps to find wedges.",
    href: "/ai-analysis",
    ctaLabel: "Analytics",
    accent: "blue",
    icon: BarChart3,
  },
  {
    title: "Competitor Intelligence",
    desc: "See who already solves this problem and where clear gaps remain.",
    href: "/ai-analysis",
    ctaLabel: "Analytics",
    accent: "cyan",
    icon: Users2,
  },
  {
    title: "SWOT Analysis",
    desc: "Structured strengths, weaknesses, opportunities, and external threats.",
    href: "/ai-analysis",
    ctaLabel: "Analytics",
    accent: "teal",
    icon: Shield,
  },
  {
    title: "Risk Assessment",
    desc: "Technical, market, financial, and regulatory risks with mitigations.",
    href: "/ai-analysis",
    ctaLabel: "Analytics",
    accent: "amber",
    icon: ShieldAlert,
  },
  {
    title: "Strategic Guidance",
    desc: "Prioritized next steps, pricing hypotheses, and GO / PIVOT / VALIDATE calls.",
    href: "/strategy-lab",
    ctaLabel: "Strategy Lab",
    accent: "amber",
    icon: Lightbulb,
  },
  {
    title: "Technical Architecture",
    desc: "System blueprints, data flows, and stack trade-off recommendations.",
    href: "/architecture",
    ctaLabel: "Architecture",
    accent: "blue",
    icon: Layers,
  },
  {
    title: "Actionable Roadmaps",
    desc: "Phased execution plans with milestones, dependencies, and checkpoints.",
    href: "/roadmap",
    ctaLabel: "Roadmap",
    accent: "cyan",
    icon: Map,
  },
];

const accentStyles: Record<BentoAccent, { card: string; iconBorder: string }> = {
  teal: {
    card: "border-l-[#00C29A] from-[#00C29A]/[0.05]",
    iconBorder: "border-[#00C29A]/60 text-[#00C29A]",
  },
  cyan: {
    card: "border-l-[#00E5FF] from-[#00E5FF]/[0.05]",
    iconBorder: "border-[#00E5FF]/60 text-[#00E5FF]",
  },
  blue: {
    card: "border-l-[#3B82F6] from-[#3B82F6]/[0.05]",
    iconBorder: "border-[#3B82F6]/60 text-[#3B82F6]",
  },
  amber: {
    card: "border-l-[#F59E0B] from-[#F59E0B]/[0.05]",
    iconBorder: "border-[#F59E0B]/60 text-[#F59E0B]",
  },
};

const workspaceTools = [
  { label: "Idea Evaluation", href: "/ai-analysis", iconKey: "Compass" },
  { label: "Strategy Lab", href: "/strategy-lab", iconKey: "Lightbulb" },
  { label: "PRD Generator", href: "/prd-generator", iconKey: "FileText" },
  { label: "Pitch Deck", href: "/pitch-deck", iconKey: "Presentation" },
  { label: "Tech Stack", href: "/tech-stack", iconKey: "Cpu" },
  { label: "Compare Ideas", href: "/compare", iconKey: "GitCompare" },
  { label: "Reports", href: "/reports", iconKey: "FileCheck" },
  { label: "Competitor Analysis", href: "/ai-analysis", iconKey: "Users2" },
];

const toolIcon = (iconKey: string) => iconMap[iconKey] ?? Compass;

export function FeatureBento() {
  const getBody = (title: string) => {
    switch (title) {
      case "AI Idea Evaluation":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
              <span>sample output</span>
              <span className="uppercase text-zinc-600">illustrative</span>
            </div>
            {[
              { k: "Urgency", v: 92 },
              { k: "Distribution", v: 78 },
            ].map((row) => (
              <div key={row.k} className="space-y-0.5">
                <div className="flex justify-between text-[10px]">
                  <span className="text-zinc-400">{row.k}</span>
                  <span className="text-zinc-200 font-mono tabular-nums">{row.v}/100</span>
                </div>
                <div className="h-1 rounded-full bg-zinc-800/90 overflow-hidden">
                  <div className="bar-fill-anim h-full rounded-full bg-[#00C29A]/70" style={{ width: `${row.v}%` }} />
                </div>
              </div>
            ))}
          </div>
        );

      case "Market Opportunity":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 mb-1.5">
              <span>snapshot</span>
              <span className="uppercase text-zinc-600">illustrative</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { k: "TAM", v: "$4.2B" },
                { k: "Wedge", v: "Solo founders" },
              ].map((x) => (
                <div key={x.k} className="flex flex-col rounded bg-[#0D0D10] border border-zinc-800/70 px-2 py-1">
                  <span className="text-[9px] text-zinc-500 uppercase font-mono">{x.k}</span>
                  <span className="text-[11px] text-zinc-100 font-semibold truncate">{x.v}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "Competitor Intelligence":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2.5 text-[10px] space-y-1">
            {["Generic chat tools", "Closed analyst suites", "Spreadsheet templates"].map((c) => (
              <div key={c} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] shrink-0" />
                <span className="text-zinc-300 truncate">{c}</span>
              </div>
            ))}
          </div>
        );

      case "SWOT Analysis":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2">
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
              {[
                { k: "S", label: "Strengths", tone: "text-[#00C29A] bg-[#00C29A]/10 border-[#00C29A]/25" },
                { k: "W", label: "Weaknesses", tone: "text-zinc-300 bg-zinc-800/60 border-zinc-700/70" },
                { k: "O", label: "Opportunities", tone: "text-[#00E5FF] bg-[#00E5FF]/10 border-[#00E5FF]/25" },
                { k: "T", label: "Threats", tone: "text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/25" },
              ].map((cell) => (
                <div key={cell.k} className={`rounded border px-1.5 py-1 flex items-center gap-1 ${cell.tone}`}>
                  <span className="font-bold">{cell.k}</span>
                  <span className="text-zinc-300 truncate">{cell.label}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "Risk Assessment":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2.5 space-y-1.5 text-[10px] font-mono">
            {[
              { label: "Market", level: "Medium", bar: "w-2/3 bg-[#F59E0B]/70" },
              { label: "Technical", level: "Low", bar: "w-1/3 bg-[#00C29A]/70" },
            ].map((r) => (
              <div key={r.label} className="space-y-0.5">
                <div className="flex justify-between text-zinc-400">
                  <span>{r.label}</span>
                  <span className="text-zinc-500">{r.level}</span>
                </div>
                <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
                  <div className={`bar-fill-anim h-full rounded-full ${r.bar}`} />
                </div>
              </div>
            ))}
          </div>
        );

      case "Strategic Guidance":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2.5 text-[10px] space-y-1">
            {[
              "10 design partner interviews",
              "Self-serve pricing wedge",
              "Focus invoice + cashflow",
            ].map((r) => (
              <div key={r} className="flex items-center gap-1.5">
                <ArrowRight className="w-3 h-3 text-[#F59E0B] shrink-0" />
                <span className="text-zinc-300 truncate">{r}</span>
              </div>
            ))}
          </div>
        );

      case "Technical Architecture":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2">
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
              {["Next.js App", "FastAPI", "PostgreSQL", "Redis Cache"].map((n) => (
                <div key={n} className="flex items-center gap-1.5 rounded bg-[#0D0D10] border border-zinc-800/70 px-1.5 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] shrink-0" />
                  <span className="text-zinc-300 truncate">{n}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "Actionable Roadmaps":
        return (
          <div className="rounded-lg bg-[#121216] border border-zinc-800/80 p-2.5 text-[10px] space-y-1">
            {["Phase 01 — Discovery", "Phase 02 — Pilot", "Phase 03 — Scale"].map((p) => (
              <div key={p} className="flex items-center justify-between gap-1.5">
                <span className="text-zinc-300 truncate">{p}</span>
                <ArrowRight className="w-3 h-3 text-zinc-600 shrink-0" />
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <section id="capabilities" className="relative z-10">
      <div className="page-shell py-10 lg:py-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-6 lg:mb-8">
          <div className="max-w-2xl">
            <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
              Capabilities
            </span>
            <h2 className="mt-1.5 text-[clamp(1.6rem,2.6vw,2.5rem)] font-extrabold tracking-tight text-white leading-[1.1]">
              Eight analytical engines for{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00E5FF] to-[#3B82F6]">
                structured venture clarity.
              </span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm lg:text-right">
            From first viability scorecard to market analysis, architecture, and
            phased execution roadmap.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
          {bento.map((b: BentoCard, index: number) => {
            const Icon = b.icon;
            const style = accentStyles[b.accent] ?? accentStyles.teal;

            const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
            };

            return (
              <ScrollReveal key={b.title} delayMs={index * 45} className="h-full">
                <Link
                  href={b.href}
                  aria-label={`Explore ${b.title}`}
                  onMouseMove={handleMove}
                  className={`spotlight-card group h-full rounded-xl bg-[#0D0D10] bg-gradient-to-br ${style.card} to-transparent border border-zinc-800/80 border-l-2 p-4 shadow-md flex flex-col gap-2.5 hover:border-zinc-700 hover:bg-[#111115] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border bg-[#121216]/90 ${style.iconBorder} transition-transform duration-200 group-hover:-translate-y-0.5`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] font-mono text-zinc-500 group-hover:text-[#00E5FF] transition-colors">
                      <span>{b.ctaLabel}</span>
                      <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">&rarr;</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-[15px] font-bold tracking-tight text-white">
                      {b.title}
                    </h3>
                    <p className="mt-1 text-[11px] sm:text-xs text-zinc-400 leading-snug">
                      {b.desc}
                    </p>
                  </div>

                  <div className="mt-auto pt-1">{getBody(b.title)}</div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Workspace tool shortcuts — preserve */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
          <span className="px-1 text-zinc-500 uppercase tracking-widest">Explore workspace:</span>
          <BentoToolStrip />
        </div>
      </div>
    </section>
  );
}

function BentoToolStrip() {
  return (
    <>
      {workspaceTools.map((tool) => (
        <Link
          key={tool.label}
          href={tool.href}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#141418] border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
        >
          {(() => {
            const Icon = toolIcon(tool.iconKey);
            return <Icon className="w-3 h-3 text-[#00C29A]" />;
          })()}
          <span>{tool.label}</span>
        </Link>
      ))}
    </>
  );
}
