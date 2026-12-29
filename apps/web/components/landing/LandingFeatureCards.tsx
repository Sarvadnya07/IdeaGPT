import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

function EvaluationPreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">Evaluation</span>
        <span className="rounded border border-[#00c29a]/30 bg-[#00c29a]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#00c29a]">Demo</span>
      </div>
      {[
        { label: "Problem clarity", pct: 82, color: "#00e5ff" },
        { label: "Market signal", pct: 68, color: "#00c29a" },
        { label: "Execution risk", pct: 44, color: "#3b82f6" },
      ].map((row) => (
        <div key={row.label}>
          <div className="mb-1 flex justify-between text-[10px] text-[#a3b0c2]">
            <span>{row.label}</span>
            <span className="font-mono text-[#f8fafc]">{row.pct}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full" style={{ width: `${row.pct}%`, backgroundColor: row.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function MarketPreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-4">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">Market map</span>
      <div className="grid grid-cols-3 gap-2">
        {["Segment", "Competitors", "Positioning", "Trends", "Buyers", "Pricing"].map((cell, i) => (
          <div
            key={cell}
            className="rounded-lg border border-slate-400/10 bg-[#0d121c] px-2 py-2 text-[10px] text-[#a3b0c2]"
            style={{ borderColor: i === 1 ? "rgba(0,229,255,0.3)" : undefined }}
          >
            {cell}
          </div>
        ))}
      </div>
      <div className="flex h-9 items-end gap-1.5" aria-hidden="true">
        {[35, 55, 42, 70, 60, 85, 74].map((h, i) => (
          <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-[#00c29a]/30 to-[#00e5ff]/70" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

function SwotPreview() {
  const quadrants = [
    { label: "S", text: "Strong workflow fit", color: "#00c29a" },
    { label: "W", text: "Setup dependency", color: "#00e5ff" },
    { label: "O", text: "Adjacent segments", color: "#3b82f6" },
    { label: "T", text: "Incumbent features", color: "#718096" },
  ];
  return (
    <div className="grid h-full grid-cols-2 gap-2 p-4">
      {quadrants.map((q) => (
        <div key={q.label} className="flex flex-col rounded-lg border border-slate-400/10 bg-[#0d121c] p-2.5">
          <span className="font-mono text-xs font-bold" style={{ color: q.color }}>{q.label}</span>
          <span className="mt-1 text-[10px] leading-snug text-[#a3b0c2]">{q.text}</span>
        </div>
      ))}
    </div>
  );
}

function RiskPreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-4">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">Risk matrix</span>
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="h-6 rounded"
            style={{
              background:
                i === 2 || i === 5
                  ? "rgba(0,229,255,0.35)"
                  : i === 6
                    ? "rgba(59,130,246,0.35)"
                    : i === 8
                      ? "rgba(0,194,154,0.35)"
                      : "rgba(148,163,184,0.08)",
            }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-[#718096]">
        <span>Low impact</span>
        <span>High impact</span>
      </div>
    </div>
  );
}

function RecommendationPreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-2 p-4">
      {["Validate with 5 target users", "Scope a 2-week MVP", "Review pricing assumptions"].map((item, i) => (
        <div key={item} className="flex items-center gap-2.5 rounded-lg border border-slate-400/10 bg-[#0d121c] px-2.5 py-2">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#00c29a]/15 font-mono text-[9px] font-bold text-[#00c29a]">
            {i + 1}
          </span>
          <span className="text-[10px] text-[#f8fafc]">{item}</span>
        </div>
      ))}
    </div>
  );
}

function RoadmapPreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-4">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">Roadmap timeline</span>
      <ol className="relative ml-2 space-y-3 border-l border-slate-400/20 pl-4">
        {["Phase 1 · Core MVP", "Phase 2 · Validation", "Phase 3 · Scale"].map((phase, i) => (
          <li key={phase} className="relative">
            <span
              className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-[#080b12]"
              style={{ backgroundColor: i === 0 ? "#00c29a" : i === 1 ? "#00e5ff" : "#3b82f6" }}
              aria-hidden="true"
            />
            <p className="text-[11px] font-medium text-[#f8fafc]">{phase}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ArchitecturePreview() {
  return (
    <div className="flex h-full items-center justify-center p-4">
      <svg viewBox="0 0 260 120" className="h-full w-full" fill="none" role="img" aria-label="Illustrative architecture diagram">
        <rect x="8" y="44" width="58" height="32" rx="6" fill="#0d121c" stroke="#00e5ff" strokeOpacity="0.4" />
        <text x="37" y="63" textAnchor="middle" fill="#a3b0c2" fontSize="9">Client</text>
        <rect x="100" y="12" width="64" height="32" rx="6" fill="#0d121c" stroke="#00c29a" strokeOpacity="0.5" />
        <text x="132" y="31" textAnchor="middle" fill="#a3b0c2" fontSize="9">API</text>
        <rect x="100" y="76" width="64" height="32" rx="6" fill="#0d121c" stroke="#3b82f6" strokeOpacity="0.5" />
        <text x="132" y="95" textAnchor="middle" fill="#a3b0c2" fontSize="9">AI Router</text>
        <rect x="196" y="44" width="56" height="32" rx="6" fill="#0d121c" stroke="#00e5ff" strokeOpacity="0.4" />
        <text x="224" y="63" textAnchor="middle" fill="#a3b0c2" fontSize="9">Datastore</text>
        <path d="M66 56 H100 M66 64 H100 M164 28 L196 46 M164 92 L196 74" stroke="#718096" strokeOpacity="0.6" />
      </svg>
    </div>
  );
}

function AnalyticsPreview() {
  return (
    <div className="flex h-full flex-col justify-center gap-2 p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">Project history</span>
        <span className="text-[10px] text-[#3b82f6]">Analytics</span>
      </div>
      <div className="flex h-16 items-end gap-1.5" aria-hidden="true">
        {[40, 62, 48, 75, 58, 88, 66, 92].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t"
            style={{
              height: `${h}%`,
              background: i > 5 ? "linear-gradient(to top, #3b82f6, #00e5ff)" : "rgba(148,163,184,0.2)",
            }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-[#718096]">
        <span>Earlier projects</span>
        <span>Latest</span>
      </div>
    </div>
  );
}


const FEATURES = [
  {
    title: "AI Idea Evaluation",
    desc: "Score feasibility, market potential, risk, and execution complexity with a structured evaluation report.",
    href: "/ai-analysis",
    preview: <EvaluationPreview />,
    span: "lg:col-span-5",
  },
  {
    title: "Market & Competitor Analysis",
    desc: "Map market segments, trends, and competitor positioning to sharpen differentiation.",
    href: "/ai-analysis",
    preview: <MarketPreview />,
    span: "lg:col-span-7",
  },
  {
    title: "SWOT Analysis",
    desc: "See strengths, weaknesses, opportunities, and threats in one clear quadrant view.",
    href: "/strategy-lab",
    preview: <SwotPreview />,
    span: "lg:col-span-4",
  },
  {
    title: "Risk Assessment",
    desc: "Identify technical, market, financial, and regulatory risks with mitigation ideas.",
    href: "/strategy-lab",
    preview: <RiskPreview />,
    span: "lg:col-span-4",
  },
  {
    title: "Strategic Recommendations",
    desc: "Turn analysis into prioritized next steps, validation experiments, and decision criteria.",
    href: "/compare",
    preview: <RecommendationPreview />,
    span: "lg:col-span-4",
  },
  {
    title: "Business Roadmaps",
    desc: "Generate phased milestones with effort, priorities, and deliverables.",
    href: "/roadmap",
    preview: <RoadmapPreview />,
    span: "lg:col-span-5",
  },
  {
    title: "Architecture Visualization",
    desc: "Create system architecture, data models, and technical blueprints for your idea.",
    href: "/architecture",
    preview: <ArchitecturePreview />,
    span: "lg:col-span-7",
  },
  {
    title: "Project History & Analytics",
    desc: "Keep evaluations, roadmaps, and reports in one persistent project workspace.",
    href: "/reports",
    preview: <AnalyticsPreview />,
    span: "lg:col-span-12",
  },
] as const;

export function LandingFeatureCards() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="lp-section lp-hairline bg-[#0b1019]"
    >
      <div className="lp-container">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="lp-eyebrow">Features</p>
            <h2
              id="features-heading"
              className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
            >
              Everything you need to take an idea seriously.
            </h2>
          </div>
          <p className="max-w-sm text-[13px] leading-relaxed text-[#a3b0c2]">
            Eight connected capabilities, from first evaluation to a roadmap your
            team can execute. Visual previews below are illustrative examples.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {FEATURES.map((feature) => (
            <Link
              key={feature.title}
              href={feature.href}
              className={`lp-card lp-card-hover group flex flex-col overflow-hidden ${feature.span}`}
            >
              <div className="h-[176px] border-b border-slate-400/10 bg-[#111927]">
                {feature.preview}
              </div>
              <div className="flex flex-1 items-start justify-between gap-4 p-5">
                <div>
                  <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#f8fafc]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                    {feature.desc}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#718096] transition-colors group-hover:text-[#00e5ff]"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
