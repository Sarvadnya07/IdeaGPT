"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

interface WorkflowStage {
  id: string;
  index: string;
  label: string;
  title: string;
  summary: string;
  tag: string;
  outputs: { key: string; value: string }[];
}

const STAGES: WorkflowStage[] = [
  {
    id: "idea",
    index: "01",
    label: "Idea submission",
    title: "Structured problem & audience intake",
    summary:
      "Capture the concept, target user, constraints, and assumptions in one repeatable record.",
    tag: "INPUT",
    outputs: [
      { key: "Concept", value: "API schema drift monitor for engineering teams" },
      { key: "Audience", value: "Platform & backend engineers (10–200 devs)" },
      { key: "Constraint", value: "Self-hostable, low-latency CI integration" },
    ],
  },
  {
    id: "evaluate",
    index: "02",
    label: "AI evaluation",
    title: "Deterministic scoring with evidence labels",
    summary:
      "Every evaluation separates observed facts from estimates, inferences, and recommendations.",
    tag: "SCORING",
    outputs: [
      { key: "Problem clarity", value: "Labeled as INFERENCE — strong recurring pain" },
      { key: "Feasibility", value: "Labeled as ESTIMATE — high with OpenAPI diffing" },
      { key: "Model routing", value: "BYOK or configured gateway provider" },
    ],
  },
  {
    id: "market",
    index: "03",
    label: "Market analysis",
    title: "Landscape, buyers & positioning signals",
    summary:
      "Organize competitor categories, switching friction, and buyer priorities into one view.",
    tag: "RESEARCH",
    outputs: [
      { key: "Category", value: "API governance & developer tooling" },
      { key: "Alternatives", value: "Manual PR reviews, ad-hoc contract tests" },
      { key: "Disclosure", value: "AI-synthesized — verify before external claims" },
    ],
  },
  {
    id: "swot",
    index: "04",
    label: "SWOT & risk",
    title: "Strengths, blind spots & execution risks",
    summary:
      "Surface technical, distribution, and adoption risks early before committing engineering weeks.",
    tag: "RISKS",
    outputs: [
      { key: "Strength", value: "Fits existing Git & CI workflows cleanly" },
      { key: "Risk", value: "Alert fatigue if false-positive rate is high" },
      { key: "Mitigation", value: "Severity gating on breaking changes only" },
    ],
  },
  {
    id: "recommend",
    index: "05",
    label: "Recommendations",
    title: "Actionable next-step decision framing",
    summary:
      "Translate analysis into concrete validation steps, MVP scope, and go/pivot criteria.",
    tag: "DECISION",
    outputs: [
      { key: "Pathway", value: "VALIDATE — test with 5 backend teams first" },
      { key: "First test", value: "GitHub Action running OpenAPI breaking diff" },
      { key: "Export", value: "Download structured JSON or Markdown report" },
    ],
  },
  {
    id: "roadmap",
    index: "06",
    label: "Roadmap",
    title: "Phased milestones & technical blueprint",
    summary:
      "Convert approved direction into milestones, system architecture, and a shareable PRD.",
    tag: "PLAN",
    outputs: [
      { key: "Phase 1", value: "CLI + CI diff engine and severity policy" },
      { key: "Phase 2", value: "Baseline history, notifications & dashboards" },
      { key: "Artifacts", value: "PRD, Architecture diagram & Roadmap saved" },
    ],
  },
];

export function HeroWorkflowViz() {
  const [activeId, setActiveId] = useState<string>("evaluate");
  const activeIndex = STAGES.findIndex((s) => s.id === activeId);
  const current = STAGES[activeIndex] ?? STAGES[0];

  return (
    <div
      className="w-full rounded-xl border border-white/[0.08] bg-[#111111] overflow-hidden text-left"
      aria-label="Illustrative IdeaGPT workflow visualization"
    >
      {/* Window chrome bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 h-11 border-b border-white/[0.08] bg-[#0D0D0D]">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-white/[0.12]" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/[0.12]" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/[0.12]" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373]">
            ideagpt / workspace / workflow
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 rounded-sm border border-white/[0.1] text-[#A3A3A3]">
          Illustrative Example
        </span>
      </div>

      {/* Connected pipeline nodes */}
      <div className="px-4 sm:px-6 py-5 border-b border-white/[0.08] overflow-x-auto">
        <div
          role="tablist"
          aria-label="Workflow stages"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 min-w-0"
        >
          {STAGES.map((stage, idx) => {
            const isActive = stage.id === activeId;
            const isComplete = idx < activeIndex;
            return (
              <button
                key={stage.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls={`workflow-panel-${stage.id}`}
                onClick={() => setActiveId(stage.id)}
                className={`relative flex flex-col items-start gap-2 p-3 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78AFF] ${
                  isActive
                    ? "bg-[#B78AFF]/[0.08] border-[#B78AFF]/60 text-[#F5F5F5]"
                    : "bg-[#141414] border-white/[0.07] text-[#A3A3A3] hover:border-white/[0.16] hover:text-[#F5F5F5]"
                }`}
              >
                <div className="w-full flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] tracking-[0.1em] ${
                      isActive ? "text-[#B78AFF]" : "text-[#737373]"
                    }`}
                  >
                    {stage.index}
                  </span>
                  {isComplete ? (
                    <Check className="w-3 h-3 text-[#B78AFF]/80" aria-hidden="true" />
                  ) : isActive ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B78AFF]" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-3 h-3 text-white/[0.16]" aria-hidden="true" />
                  )}
                </div>
                <span className="text-[12px] font-medium leading-tight">
                  {stage.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active stage detail panel */}
      <motion.div
        key={current.id}
        id={`workflow-panel-${current.id}`}
        role="tabpanel"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]"
      >
        <div className="lg:col-span-5 p-5 sm:p-7 space-y-3">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B78AFF]">
            <span>{current.index}</span>
            <span className="text-white/20">/</span>
            <span>{current.tag}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-medium tracking-[-0.01em] text-[#F5F5F5]">
            {current.title}
          </h3>
          <p className="text-[14px] leading-relaxed text-[#A3A3A3]">
            {current.summary}
          </p>
        </div>

        <div className="lg:col-span-7 p-5 sm:p-7 bg-[#0D0D0D]/60">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-4">
            Structured Output Record (Illustrative)
          </div>
          <dl className="divide-y divide-white/[0.06]">
            {current.outputs.map((row) => (
              <div
                key={row.key}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6"
              >
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#737373] shrink-0">
                  {row.key}
                </dt>
                <dd className="text-[13px] text-[#F5F5F5] sm:text-right">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </motion.div>
    </div>
  );
}
