"use client";

import React, { useEffect, useState } from "react";
import { Compass, BarChart3, Shield, Pin, Layers, Map } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const steps = [
  {
    num: "01",
    title: "Submit Your Idea",
    desc: "Describe your business idea, concept or proposed product.",
    output: "Structured Brief",
    evidence: "INPUT",
    detail: "Captures problem statement, target users, constraints, and key assumptions inside a persistent workspace.",
    highlights: ["Problem & target audience", "Scope & technical constraints", "Saved project record"],
    icon: Pin,
    color: "#00E5FF",
  },
  {
    num: "02",
    title: "Analyze the Opportunity",
    desc: "Examine the available market and relevant business context.",
    output: "Market Map",
    evidence: "ESTIMATE",
    detail: "Maps buyer segments, adjacent alternatives, competitive positioning, and potential white-space gaps.",
    highlights: ["Competitor categories", "Differentiation signals", "Buyer friction points"],
    icon: BarChart3,
    color: "#3B82F6",
  },
  {
    num: "03",
    title: "Evaluate Viability",
    desc: "Structure the evaluation and identify important considerations.",
    output: "Scored Rubric",
    evidence: "ESTIMATE",
    detail: "Scores clarity, feasibility, market signal, and complexity with deterministic rubrics you can compare over time.",
    highlights: ["Dimension score breakdown", "Versioned comparisons", "Explicit uncertainty flags"],
    icon: Compass,
    color: "#00C29A",
  },
  {
    num: "04",
    title: "Identify Strengths & Risks",
    desc: "Understand opportunities, weaknesses and potential challenges.",
    output: "SWOT + Risks",
    evidence: "INFERENCE",
    detail: "Builds a structured 2×2 SWOT and surfaces technical, adoption, financial, and regulatory failure modes.",
    highlights: ["2×2 SWOT matrix", "Failure mode categorization", "Targeted mitigations"],
    icon: Shield,
    color: "#F59E0B",
  },
  {
    num: "05",
    title: "Generate Architecture & Strategy",
    desc: "Translate the analysis into technical direction and strategic recommendations.",
    output: "Blueprint + PRD",
    evidence: "RECOMMENDATION",
    detail: "Produces recommended Go/Pivot pathways, system architecture flows, stack rationale, and scoped PRD drafts.",
    highlights: ["Go / Validate / Pivot framing", "System & stack blueprint", "Exportable PRD draft"],
    icon: Layers,
    color: "#3B82F6",
  },
  {
    num: "06",
    title: "Build an Actionable Roadmap",
    desc: "Organize the next steps into an execution-oriented plan.",
    output: "Phased Plan",
    evidence: "RECOMMENDATION",
    detail: "Turns approved direction into ordered MVP-to-scale milestones with deliverables and Markdown/JSON exports.",
    highlights: ["MVP → Pilot → Scale phases", "Validation checkpoints", "Markdown & JSON exports"],
    icon: Map,
    color: "#00C29A",
  },
] as const;

export function WorkflowTimeline() {
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Continuous left-to-right loop (pauses on hover/focus; disabled under reduced motion)
  useEffect(() => {
    if (reduced || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % steps.length);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [reduced, isPaused]);

  const active = steps[activeIndex];
  const ActiveIcon = active.icon;
  const progressPct = (activeIndex / (steps.length - 1)) * 100;

  return (
    <section
      id="how-it-works"
      aria-labelledby="workflow-heading"
      className="relative z-10 overflow-hidden"
    >
      <div className="page-shell py-10 lg:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 lg:mb-7">
          <div className="max-w-2xl">
            <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
              Workflow
            </span>
            <h2
              id="workflow-heading"
              className="mt-1.5 text-[clamp(1.6rem,2.6vw,2.5rem)] font-extrabold tracking-tight text-white leading-[1.1]"
            >
              Your Idea. A Structured Path Forward.
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xl">
              Six focused steps take you from a rough concept to a plan you can
              act on — with evidence-labeled reasoning at every stage.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-end">
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              {isPaused ? "Paused" : reduced ? "Static" : "Looping"}
            </span>
            <span
              className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full border transition-colors duration-300"
              style={{
                color: active.color,
                borderColor: `${active.color}50`,
                backgroundColor: `${active.color}15`,
              }}
            >
              {active.num} / 06
            </span>
          </div>
        </div>

        {/* Desktop Left-to-Right 2D Animated Pipeline */}
        <div
          className="hidden lg:block relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Base rail aligned EXACTLY through center of 52px nodes: top-[26px] */}
          <div
            className="absolute top-[26px] left-[8.333%] right-[8.333%] h-[2px] -translate-y-1/2 rounded-full bg-zinc-800/90 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] via-[#3B82F6] to-[#00C29A] transition-all duration-500 ease-out"
              style={{ width: `${reduced ? 100 : progressPct}%` }}
            />
          </div>

          {/* Traveling 2D signal pulse dot along the rail */}
          {!reduced && (
            <div
              className="absolute top-[26px] left-[8.333%] right-[8.333%] h-0 pointer-events-none"
              aria-hidden="true"
            >
              <div
                className="relative -translate-y-1/2 transition-all duration-500 ease-out"
                style={{ left: `${progressPct}%` }}
              >
                <span
                  className="block w-3 h-3 -ml-1.5 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: active.color,
                    boxShadow: `0 0 18px 5px ${active.color}aa`,
                  }}
                />
              </div>
            </div>
          )}

          {/* 6 Step Columns */}
          <ol className="relative grid grid-cols-6 gap-3 items-stretch">
            {steps.map((step, i) => {
              const Icon = step.icon;
              const isActive = i === activeIndex;
              const isCompleted = reduced || i < activeIndex;

              return (
                <li key={step.num} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    onFocus={() => {
                      setIsPaused(true);
                      setActiveIndex(i);
                    }}
                    onBlur={() => setIsPaused(false)}
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`Step ${step.num}: ${step.title}`}
                    className="relative z-10 w-[52px] h-[52px] rounded-full flex items-center justify-center bg-[#09090C] transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070709]"
                    style={{
                      borderWidth: 2,
                      borderStyle: "solid",
                      borderColor: isActive || isCompleted ? step.color : "#27272a",
                      backgroundColor: isActive
                        ? `${step.color}28`
                        : isCompleted
                          ? `${step.color}14`
                          : "#0B0B0E",
                      transform: isActive ? "scale(1.1)" : "scale(1)",
                      boxShadow: isActive
                        ? `0 0 28px ${step.color}55, inset 0 0 12px ${step.color}25`
                        : isCompleted
                          ? `0 0 12px ${step.color}22`
                          : "none",
                    }}
                  >
                    <Icon
                      className="w-5 h-5 transition-transform duration-300"
                      style={{
                        color: isActive || isCompleted ? step.color : "#71717a",
                        transform: isActive ? "scale(1.08)" : "scale(1)",
                      }}
                      aria-hidden="true"
                    />
                  </button>

                  <span
                    aria-hidden="true"
                    className="w-[2px] h-3 transition-colors duration-300"
                    style={{
                      backgroundColor: isActive
                        ? step.color
                        : isCompleted
                          ? `${step.color}55`
                          : "#27272a",
                    }}
                  />

                  <span
                    className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border transition-all duration-300"
                    style={{
                      color: isActive || isCompleted ? step.color : "#71717a",
                      borderColor: isActive
                        ? `${step.color}66`
                        : isCompleted
                          ? `${step.color}30`
                          : "#27272a",
                      backgroundColor: isActive ? `${step.color}1f` : `${step.color}0d`,
                    }}
                  >
                    Step {step.num}
                  </span>

                  <div
                    onClick={() => setActiveIndex(i)}
                    className="mt-2 w-full flex-1 flex flex-col justify-between rounded-xl border p-3 text-center cursor-pointer transition-all duration-300 ease-out"
                    style={{
                      backgroundColor: isActive ? "#121218" : "#0D0D11",
                      borderColor: isActive
                        ? `${step.color}70`
                        : isCompleted
                          ? `${step.color}28`
                          : "rgba(39,39,42,0.85)",
                      transform: isActive ? "translateY(-4px)" : "translateY(0)",
                      boxShadow: isActive ? `0 14px 34px ${step.color}1c` : "none",
                    }}
                  >
                    <div>
                      <h3 className="text-[13px] font-bold text-white tracking-tight leading-snug">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] text-zinc-400 leading-snug">
                        {step.desc}
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-zinc-800/80">
                      <span
                        className="inline-block font-mono text-[9.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded"
                        style={{
                          color: isActive || isCompleted ? step.color : "#a1a1aa",
                          backgroundColor: `${step.color}12`,
                        }}
                      >
                        {step.output}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Live Stage Detail Spotlight Bar */}
          <div
            className="mt-4 rounded-2xl border bg-[#0E0E13] p-4 transition-all duration-300"
            style={{ borderColor: `${active.color}40` }}
          >
            <div className="grid grid-cols-12 gap-5 items-center">
              <div className="col-span-7 flex items-start gap-3.5">
                <span
                  className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center border"
                  style={{
                    color: active.color,
                    borderColor: `${active.color}45`,
                    backgroundColor: `${active.color}16`,
                  }}
                >
                  <ActiveIcon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="font-mono text-[10px] font-bold uppercase tracking-widest"
                      style={{ color: active.color }}
                    >
                      Step {active.num} · {active.output}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-zinc-700/80 text-zinc-300">
                      {active.evidence}
                    </span>
                  </div>
                  <h3 className="mt-0.5 text-sm sm:text-base font-bold text-white">
                    {active.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                    {active.detail}
                  </p>
                </div>
              </div>

              <ul className="col-span-5 grid grid-cols-1 gap-1.5 border-l border-zinc-800/80 pl-5">
                {active.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-zinc-200">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: active.color }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Step Dots */}
          <div className="mt-3.5 flex items-center justify-center gap-2">
            {steps.map((step, i) => (
              <button
                key={step.num}
                type="button"
                aria-label={`Go to step ${step.num}`}
                onClick={() => setActiveIndex(i)}
                className="h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                style={{
                  width: i === activeIndex ? 28 : 8,
                  backgroundColor:
                    i === activeIndex
                      ? step.color
                      : i < activeIndex
                        ? `${step.color}66`
                        : "#27272a",
                }}
              />
            ))}
          </div>
        </div>

        {/* Tablet & Mobile Vertical Animated Timeline */}
        <div
          className="lg:hidden relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            className="absolute left-[19px] top-5 bottom-5 w-[2px] rounded-full bg-zinc-800/90 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="w-full rounded-full bg-gradient-to-b from-[#00E5FF] via-[#3B82F6] to-[#00C29A] transition-all duration-500 ease-out"
              style={{ height: `${reduced ? 100 : progressPct}%` }}
            />
          </div>

          <ol className="relative space-y-4">
            {steps.map((step, i) => {
              const Icon = step.icon;
              const isActive = i === activeIndex;
              const isCompleted = reduced || i < activeIndex;

              return (
                <li
                  key={step.num}
                  className="relative flex items-start gap-4"
                  onClick={() => setActiveIndex(i)}
                >
                  <button
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`Step ${step.num}: ${step.title}`}
                    className="relative z-10 w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-[#09090C] transition-all duration-300"
                    style={{
                      borderWidth: 2,
                      borderStyle: "solid",
                      borderColor: isActive || isCompleted ? step.color : "#27272a",
                      backgroundColor: isActive ? `${step.color}24` : "#0B0B0E",
                      boxShadow: isActive ? `0 0 18px ${step.color}55` : "none",
                    }}
                  >
                    <Icon
                      className="w-4 h-4"
                      style={{ color: isActive || isCompleted ? step.color : "#71717a" }}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    className="flex-1 rounded-xl border p-4 transition-all duration-300"
                    style={{
                      backgroundColor: isActive ? "#121218" : "#0D0D11",
                      borderColor: isActive ? `${step.color}66` : "rgba(39,39,42,0.85)",
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                        style={{ color: step.color, backgroundColor: `${step.color}18` }}
                      >
                        Step {step.num}
                      </span>
                      <span className="text-[9.5px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border border-zinc-700/80 text-zinc-300">
                        {step.output}
                      </span>
                      <span className="text-[9px] font-mono uppercase text-zinc-500">
                        {step.evidence}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-white tracking-tight">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                      {step.detail}
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
                      {step.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                          <span
                            className="w-1 h-1 rounded-full shrink-0"
                            style={{ backgroundColor: step.color }}
                            aria-hidden="true"
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Background ambient glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-[#00C29A]/5 blur-[160px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[600px] h-[600px] rounded-full bg-[#0284C7]/5 blur-[180px] pointer-events-none" />
    </section>
  );
}
