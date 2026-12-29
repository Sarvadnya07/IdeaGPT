"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

interface ShowcaseTab {
  id: string;
  label: string;
  href: string;
  cta: string;
  title: string;
  desc: string;
}

const TABS: ShowcaseTab[] = [
  {
    id: "evaluation",
    label: "Evaluation",
    href: "/ai-analysis",
    cta: "Open AI Analysis",
    title: "Structured evaluation with visible reasoning",
    desc: "Review dimension scores and evidence labels in one panel. Previews below are illustrative example data.",
  },
  {
    id: "swot",
    label: "SWOT & Risks",
    href: "/strategy-lab",
    cta: "Open Strategy Lab",
    title: "Trade-offs and risks mapped side by side",
    desc: "Inspect strengths, weaknesses, opportunities, threats, and risk factors before committing time.",
  },
  {
    id: "architecture",
    label: "Architecture",
    href: "/architecture",
    cta: "Open Architecture",
    title: "System blueprint and stack rationale",
    desc: "See proposed service boundaries, data flow, and infrastructure choices aligned with your constraints.",
  },
  {
    id: "roadmap",
    label: "Roadmap",
    href: "/roadmap",
    cta: "Open Roadmap",
    title: "Phased milestones tied to scope",
    desc: "Break validated direction into execution phases, deliverables, and review checkpoints.",
  },
];

const EVALUATION_ROWS = [
  { label: "Problem clarity", score: 82, tag: "INFERENCE", tagColor: "#3b82f6" },
  { label: "Market potential", score: 68, tag: "ESTIMATE", tagColor: "#00c29a" },
  { label: "Technical feasibility", score: 76, tag: "ESTIMATE", tagColor: "#00c29a" },
  { label: "Execution complexity", score: 54, tag: "INFERENCE", tagColor: "#3b82f6" },
];

function EvaluationPanel() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="lp-card p-5 lg:col-span-5">
        <p className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">Overall readiness</p>
        <div className="mt-4 flex items-end gap-2">
          <span className="text-5xl font-extrabold tracking-tight text-[#f8fafc]">72</span>
          <span className="mb-1.5 text-xs text-[#718096]">/ 100 · illustrative</span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-[#00c29a] via-[#00e5ff] to-[#3b82f6]" />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          {[
            { label: "Verdict", value: "Validate first", color: "#00c29a" },
            { label: "Fact coverage", value: "Moderate", color: "#00e5ff" },
            { label: "Top risk", value: "Adoption", color: "#3b82f6" },
            { label: "Next step", value: "5 user tests", color: "#a3b0c2" },
          ].map((cell) => (
            <div key={cell.label} className="rounded-lg border border-slate-400/10 bg-[#0d121c] p-2.5">
              <p className="text-[10px] text-[#718096]">{cell.label}</p>
              <p className="mt-0.5 text-xs font-semibold" style={{ color: cell.color }}>{cell.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lp-card overflow-hidden lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-400/10 bg-[#0d121c] px-4 py-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#a3b0c2]">Dimension scores</span>
          <span className="font-mono text-[10px] text-[#718096]">Example project</span>
        </div>
        <ul className="divide-y divide-slate-400/10">
          {EVALUATION_ROWS.map((row) => (
            <li key={row.label} className="flex items-center gap-3 px-4 py-3">
              <span className="w-36 shrink-0 text-xs text-[#f8fafc]">{row.label}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-gradient-to-r from-[#00c29a] to-[#00e5ff]" style={{ width: `${row.score}%` }} />
              </div>
              <span className="w-7 text-right font-mono text-[11px] text-[#f8fafc]">{row.score}</span>
              <span
                className="hidden w-[86px] rounded border px-1.5 py-0.5 text-center font-mono text-[9px] font-bold sm:block"
                style={{ color: row.tagColor, borderColor: `${row.tagColor}55`, backgroundColor: `${row.tagColor}18` }}
              >
                {row.tag}
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-slate-400/10 px-4 py-3 text-[11px] text-[#718096]">
          Scores are illustrative preview data, not a live evaluation.
        </div>
      </div>
    </div>
  );
}

function SwotRiskPanel() {
  const swot = [
    { key: "Strengths", color: "#00c29a", items: ["Fits an existing daily workflow", "Clear value for small teams"] },
    { key: "Weaknesses", color: "#00e5ff", items: ["Needs reliable input data", "Early trust must be earned"] },
    { key: "Opportunities", color: "#3b82f6", items: ["Adjacent team use cases", "Template-driven onboarding"] },
    { key: "Threats", color: "#94a3b8", items: ["Larger tools adding features", "Switching cost for users"] },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
        {swot.map((q) => (
          <div key={q.key} className="lp-card p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: q.color }}>
              {q.key}
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {q.items.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-[#a3b0c2]">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: q.color }} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="lp-card flex flex-col justify-between p-5 lg:col-span-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">Risk assessment</p>
          <ul className="mt-3 space-y-3">
            {[
              { name: "Adoption risk", level: "Medium", pct: 55, color: "#00e5ff" },
              { name: "Technical risk", level: "Low", pct: 30, color: "#00c29a" },
              { name: "Market risk", level: "Medium", pct: 48, color: "#3b82f6" },
            ].map((r) => (
              <li key={r.name}>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-[#f8fafc]">{r.name}</span>
                  <span style={{ color: r.color }}>{r.level}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full rounded-full" style={{ width: `${r.pct}%`, backgroundColor: r.color }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 border-t border-slate-400/10 pt-3 text-[11px] text-[#718096]">
          Illustrative preview. Real results depend on your idea and inputs.
        </p>
      </div>
    </div>
  );
}

function ArchitecturePanel() {
  const layers = [
    { name: "Web client", tech: "Next.js · TypeScript", color: "#00e5ff" },
    { name: "API layer", tech: "FastAPI · Async", color: "#00c29a" },
    { name: "AI routing", tech: "Configured provider / BYOK", color: "#3b82f6" },
    { name: "Data", tech: "PostgreSQL", color: "#60a5fa" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="lp-card flex items-center justify-center p-5 lg:col-span-7">
        <svg viewBox="0 0 460 220" className="h-auto w-full max-w-[520px]" fill="none" role="img" aria-label="Illustrative system architecture diagram">
          <defs>
            <linearGradient id="lpEdge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00c29a" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          <rect x="16" y="86" width="120" height="48" rx="10" fill="#0d121c" stroke="#00e5ff" strokeOpacity="0.5" />
          <text x="76" y="114" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">Web client</text>
          <rect x="176" y="40" width="120" height="48" rx="10" fill="#0d121c" stroke="#00c29a" strokeOpacity="0.5" />
          <text x="236" y="68" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">API layer</text>
          <rect x="176" y="132" width="120" height="48" rx="10" fill="#0d121c" stroke="#3b82f6" strokeOpacity="0.5" />
          <text x="236" y="160" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">AI routing</text>
          <rect x="336" y="86" width="108" height="48" rx="10" fill="#0d121c" stroke="#60a5fa" strokeOpacity="0.5" />
          <text x="390" y="114" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">Data store</text>
          <path d="M136 110 H176 M296 64 L336 102 M296 156 L336 118 M236 88 V132" stroke="url(#lpEdge)" strokeWidth="1.5" strokeOpacity="0.7" />
          <circle cx="156" cy="110" r="3" fill="#00e5ff" />
          <circle cx="236" cy="108" r="3" fill="#00c29a" />
        </svg>
      </div>
      <div className="lp-card overflow-hidden lg:col-span-5">
        <div className="border-b border-slate-400/10 bg-[#0d121c] px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-[#a3b0c2]">
          Suggested layers
        </div>
        <ul className="divide-y divide-slate-400/10">
          {layers.map((l) => (
            <li key={l.name} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="flex items-center gap-2 text-xs font-medium text-[#f8fafc]">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: l.color }} aria-hidden="true" />
                {l.name}
              </span>
              <span className="text-right font-mono text-[10px] text-[#a3b0c2]">{l.tech}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function RoadmapPanel() {
  const phases = [
    { phase: "Phase 1", title: "MVP", window: "Weeks 1–3", items: ["Core workflow", "Basic validation"], color: "#00c29a" },
    { phase: "Phase 2", title: "Validation", window: "Weeks 4–6", items: ["User testing", "Feedback loop"], color: "#00e5ff" },
    { phase: "Phase 3", title: "Scale", window: "Weeks 7–10", items: ["Automation", "Reporting"], color: "#3b82f6" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {phases.map((p) => (
        <div key={p.phase} className="lp-card p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: p.color }}>{p.phase}</span>
            <span className="font-mono text-[10px] text-[#718096]">{p.window}</span>
          </div>
          <h4 className="mt-2 text-lg font-bold text-[#f8fafc]">{p.title}</h4>
          <ul className="mt-3 space-y-2 border-t border-slate-400/10 pt-3">
            {p.items.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-[#a3b0c2]">
                <Check className="h-3.5 w-3.5 shrink-0" style={{ color: p.color }} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}


export function LandingProductShowcase() {
  const [activeId, setActiveId] = useState<string>("evaluation");
  const active = TABS.find((t) => t.id === activeId) ?? TABS[0];

  return (
    <section id="showcase" aria-labelledby="showcase-heading" className="lp-section lp-hairline bg-[#0b1019]">
      <div className="lp-container">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="lp-eyebrow">Product showcase</p>
            <h2 id="showcase-heading" className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl">
              One workspace. Every decision artifact.
            </h2>
          </div>
          <div role="tablist" aria-label="Product showcase views" className="flex flex-wrap gap-1 rounded-xl border border-slate-400/10 bg-[#111927] p-1">
            {TABS.map((tab) => {
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  id={`showcase-tab-${tab.id}`}
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`showcase-panel-${tab.id}`}
                  onClick={() => setActiveId(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-[#00c29a] to-[#00e5ff] text-[#041016]"
                      : "text-[#a3b0c2] hover:bg-white/[0.04] hover:text-[#f8fafc]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lp-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/10 bg-[#0d121c] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500/40" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500/40" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500/40" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#718096]">
                ideagpt / workspace / {active.id}
              </span>
            </div>
            <span className="rounded border border-slate-400/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#a3b0c2]">
              Illustrative preview
            </span>
          </div>

          <div key={active.id} id={`showcase-panel-${active.id}`} role="tabpanel" aria-labelledby={`showcase-tab-${active.id}`} className="lp-panel-in p-4 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-lg font-bold tracking-[-0.015em] text-[#f8fafc]">{active.title}</h3>
                <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#a3b0c2]">{active.desc}</p>
              </div>
              <Link href={active.href} className="lp-btn-secondary shrink-0 !min-h-[36px] !px-3 !text-xs">
                <span>{active.cta}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {active.id === "evaluation" && <EvaluationPanel />}
            {active.id === "swot" && <SwotRiskPanel />}
            {active.id === "architecture" && <ArchitecturePanel />}
            {active.id === "roadmap" && <RoadmapPanel />}
          </div>
        </div>
      </div>
    </section>
  );
}
