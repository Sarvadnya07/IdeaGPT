"use client";

import React, { useState, useRef, KeyboardEvent, useEffect } from "react";
import {
  Target,
  Check,
  Layers,
  Cpu as CpuIcon,
} from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface Tab {
  id: string;
  label: string;
  panelLabel: string;
  keyColor: string;
}

const showcaseTabs: Tab[] = [
  {
    id: "evaluation",
    label: "Evaluation",
    panelLabel: "Evaluation Engine Multi-dimensional viability scoring Every submission is benchmarked across market demand, problem urgency, distribution feasibility, and revenue durability — giving you an immediate signal before you write code.",
    keyColor: "#00C29A",
  },
  {
    id: "swot",
    label: "SWOT & Risks",
    panelLabel: "Risk Matrix Structured SWOT and mitigation Surface critical assumptions and operational risks with concrete mitigation strategies tailored to your business model.",
    keyColor: "#F59E0B",
  },
  {
    id: "architecture",
    label: "Architecture",
    panelLabel: "System Blueprint Technical architecture visualization Translate business requirements into a clean, scalable stack — covering ingestion, inference, storage, and client delivery.",
    keyColor: "#3B82F6",
  },
  {
    id: "roadmap",
    label: "Roadmap",
    panelLabel: "Execution Plan Phased business roadmap Move from validation to launch with clear, time-boxed deliverables and measurable go-to-market checkpoints.",
    keyColor: "#00C29A",
  },
];

export function ProductShowcase(props: { reducedMotion?: boolean } = {}) {
  const [activeTab, setActiveTab] = useState<string>(showcaseTabs[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = props.reducedMotion ?? useReducedMotion();

  useEffect(() => {
    const idx = showcaseTabs.findIndex((t) => t.id === activeTab);
    if (idx >= 0) {
      tabRefs.current[idx]?.focus();
    }
  }, [activeTab]);

  const go = (dir: number) => {
    const idx = showcaseTabs.findIndex((t) => t.id === activeTab);
    if (idx < 0) return;
    const next = (idx + dir + showcaseTabs.length) % showcaseTabs.length;
    setActiveTab(showcaseTabs[next].id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  };

  return (
    <section className="relative z-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-12 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
              Product Showcase
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
              Precision views for every stage of analysis.
            </h2>
            <p className="mt-4 text-sm text-zinc-400 leading-relaxed max-w-xl">
              Switch between the four core output views to see how IdeaGPT
              structures evaluation, risk, architecture, and execution planning.
            </p>
          </div>
        </div>

        <div
          className={`flex flex-wrap gap-2 p-1.5 rounded-xl bg-[#0D0D10] border border-zinc-800/80 ${
            reduced ? "" : "animate-fade-up"
          }`}
          role="tablist"
          aria-label="Product showcase"
          data-testid="showcase-tablist"
        >
          {showcaseTabs.map((tab, i) => (
            <button
              key={tab.id}
              ref={(el) => { tabRefs.current[i] = el; }}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`showcase-panel-${tab.id}`}
              id={`showcase-tab-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onKeyDown={handleKeyDown}
              onClick={() => setActiveTab(tab.id)}
              className="relative px-4 py-2.5 rounded-lg text-xs font-bold transition-colors text-zinc-400 hover:text-white"
              style={{
                backgroundColor: activeTab === tab.id ? tab.keyColor : undefined,
                color: activeTab === tab.id ? "#070709" : undefined,
                boxShadow: activeTab === tab.id ? `0 0 20px ${tab.keyColor}66` : undefined,
              }}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute -bottom-0.5 left-5 right-5 h-0.5 rounded-full bg-zinc-950" />
              )}
            </button>
          ))}
        </div>

        {/* Tab panels */}
        {showcaseTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const content = <ShowcasePanel tab={tab} reduced={reduced} />;

          return (
            <div
              key={tab.id}
              id={`showcase-panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`showcase-tab-${tab.id}`}
              tabIndex={0}
              hidden={!isActive}
              className={`${isActive ? "" : "hidden"}`}
            >
              {content}
            </div>
          );
        })}

        {/* Focus hint for screen readers */}
        <span className="sr-only" aria-live="polite">
          Active tab: {showcaseTabs.find((t) => t.id === activeTab)?.label}.
        </span>
      </div>

      {/* Background accents */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-[#00C29A]/5 blur-[160px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[600px] h-[600px] rounded-full bg-[#0284C7]/5 blur-[180px] pointer-events-none" />
    </section>
  );
}

function ShowcasePanel({ tab, reduced }: { tab: Tab; reduced: boolean }) {
  if (tab.id === "evaluation") {
    return (
      <div className={`rounded-xl bg-[#0D0D10] border border-zinc-800/80 p-6 lg:p-10 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ${reduced ? "" : "animate-fade-in"}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00C29A]/15 border border-[#00C29A]/30 text-[10px] font-mono font-bold text-[#00C29A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00C29A]" />
              Evaluation Engine
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Multi-dimensional viability scoring
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Every submission is benchmarked across market demand, problem
              urgency, distribution feasibility, and revenue durability —
              giving you an immediate signal before you write code.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-[#121216] border border-zinc-800/80">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                Overall Score
              </span>
              <p className="mt-2 text-4xl font-black text-[#00C29A] tabular-nums">
                84.5
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Illustrative sample output
              </p>
            </div>
            <div className="p-5 rounded-xl bg-[#121216] border border-zinc-800/80 space-y-3">
              {[
                { label: "Problem Urgency", value: 92, color: "#00C29A" },
                { label: "Distribution", value: 76, color: "#3B82F6" },
                { label: "Moat Potential", value: 81, color: "#00E5FF" },
              ].map((metric) => (
                <div key={metric.label}>
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-zinc-400">{metric.label}</span>
                    <span className="text-zinc-200 tabular-nums">{metric.value}/100</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-800/80">
                    <div
                      className="h-full rounded-full"
                      style={{ backgroundColor: metric.color, width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab.id === "swot") {
    return (
      <div className={`rounded-xl bg-[#0D0D10] border border-zinc-800/80 p-6 lg:p-10 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ${reduced ? "" : "animate-fade-in"}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[10px] font-mono font-bold text-[#F59E0B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
              Risk Matrix
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Structured SWOT and mitigation
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Surface critical assumptions and operational risks with
              concrete mitigation strategies tailored to your business
              model.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                label: "Strengths",
                color: "#00C29A",
                text: "Automated workflow wedge with measurable ROI for early adopters.",
              },
              {
                label: "Opportunities",
                color: "#00E5FF",
                text: "Legacy incumbents lack evidence-labeled, API-first analysis.",
              },
              {
                label: "Weaknesses",
                color: "rgba(248,250,252,0.85)",
                text: "Output quality depends on the depth of your idea description.",
              },
              {
                label: "Threats",
                color: "#EF4444",
                text: "Generic chat tools and platform bundling in adjacent suites.",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-xl bg-[#121216] border border-zinc-800/80"
              >
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider" style={{ color: item.color }}>
                  {item.label}
                </span>
                <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab.id === "architecture") {
    return (
      <div className={`rounded-xl bg-[#0D0D10] border border-zinc-800/80 p-6 lg:p-10 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ${reduced ? "" : "animate-fade-in"}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[10px] font-mono font-bold text-[#3B82F6]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
              System Blueprint
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Technical architecture visualization
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Translate business requirements into a clean, scalable stack —
              covering ingestion, inference, storage, and client delivery.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: "API & Ingestion",
                text: "Next.js app, FastAPI routes, and async workers",
                icon: CpuIcon,
              },
              {
                label: "AI Orchestration",
                text: "Multi-provider routing, fallback, and evidence checks",
                icon: Target,
              },
              {
                label: "Data Layer",
                text: "PostgreSQL records, Redis cache, Clerk auth",
                icon: Layers,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="p-4 rounded-xl bg-[#121216] border border-zinc-800/80"
                >
                  <Icon className="w-4 h-4 text-[#00C29A] mb-2" />
                  <h4 className="text-sm font-bold text-white">
                    {item.label}
                  </h4>
                  <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Roadmap
  return (
    <div className={`rounded-xl bg-[#0D0D10] border border-zinc-800/80 p-6 lg:p-10 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ${reduced ? "" : "animate-fade-in"}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00C29A]/15 border border-[#00C29A]/30 text-[10px] font-mono font-bold text-[#00C29A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00C29A]" />
            Execution Plan
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Phased business roadmap
          </h3>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Move from validation to launch with clear, time-boxed
            deliverables and measurable go-to-market checkpoints.
          </p>
        </div>
        <div className="lg:col-span-7 space-y-3">
          {[
            {
              phase: "Phase 01 — Weeks 1–4",
              title: "Design Partner Discovery & MVP",
              color: "#00C29A",
            },
            {
              phase: "Phase 02 — Weeks 5–10",
              title: "Pilot Rollout & Feedback Loop",
              color: "#00E5FF",
            },
            {
              phase: "Phase 03 — Weeks 11–16",
              title: "Self-Serve Onboarding & Scale",
              color: "#A1A1AA",
            },
          ].map((item) => (
            <div
              key={item.phase}
              className="p-4 rounded-xl bg-[#121216] border border-zinc-800/80 flex items-center justify-between gap-4"
            >
              <div>
                <span style={{ color: item.color }} className="text-[10px] font-mono font-bold">
                  {item.phase}
                </span>
                <p className="mt-1 text-sm font-bold text-white">
                  {item.title}
                </p>
              </div>
              <Check className="w-4 h-4 text-[#00C29A] shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
