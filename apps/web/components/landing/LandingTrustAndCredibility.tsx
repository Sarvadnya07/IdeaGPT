import React from "react";
import { CheckCircle2, ShieldCheck, FileSearch, Network, ClipboardList } from "lucide-react";

const STRENGTHS = [
  {
    icon: ClipboardList,
    title: "Structured idea evaluation",
    desc: "Every concept is captured in a repeatable format, scored on explicit dimensions instead of a single vague verdict.",
  },
  {
    icon: FileSearch,
    title: "Evidence-oriented reasoning",
    desc: "Claims are tagged as Fact, Estimate, Inference, or Recommendation so you can see what is backed and what is assumed.",
  },
  {
    icon: Network,
    title: "AI-assisted analysis",
    desc: "Use your own provider keys to run market, competitor, SWOT, and risk analysis from one connected workflow.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent evaluation outputs",
    desc: "Review scoring, assumptions, and reasoning inside a persistent workspace, then export to Markdown or JSON.",
  },
  {
    icon: CheckCircle2,
    title: "Actionable recommendations",
    desc: "Turn findings into next steps, validation experiments, a technical design, and a phased business roadmap.",
  },
] as const;

const PIPELINE = [
  { label: "Idea input", detail: "Concept, audience, constraints" },
  { label: "Evidence & research", detail: "Facts and sources separated" },
  { label: "Reasoning & scoring", detail: "Deterministic evaluation tools" },
  { label: "Structured outputs", detail: "SWOT, risks, roadmap, architecture" },
] as const;

export function LandingTrustAndCredibility() {
  return (
    <section aria-labelledby="credibility-heading" className="lp-section lp-hairline">
      <div className="lp-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="lp-eyebrow">Built for clearer decisions</p>
            <h2
              id="credibility-heading"
              className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
            >
              Reasoning you can inspect, not a black box.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#a3b0c2]">
              IdeaGPT is built around one principle: an idea deserves an honest
              breakdown before it gets your time and money. Each evaluation keeps
              facts, estimates, inferences, and recommendations separate.
            </p>

            {/* Architecture / workflow visualization */}
            <div className="lp-card mt-8 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-400/10 bg-[#0d121c] px-4 py-2.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#a3b0c2]">
                  Evaluation pipeline
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#718096]">
                  Illustrative
                </span>
              </div>
              <ol className="divide-y divide-slate-400/10">
                {PIPELINE.map((stage, i) => (
                  <li key={stage.label} className="flex items-center gap-4 px-4 py-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#00c29a]/25 bg-[#00c29a]/10 font-mono text-[10px] font-bold text-[#00c29a]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#f8fafc]">{stage.label}</p>
                      <p className="text-[11px] text-[#a3b0c2]">{stage.detail}</p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#00e5ff]/70"
                    />
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <ul className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {STRENGTHS.map((item, index) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className={`lp-card lp-card-hover flex flex-col gap-3 p-6 ${
                    index === 0 ? "sm:col-span-2 sm:flex-row sm:items-start sm:gap-5" : ""
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-400/15 bg-[#172235] text-[#00e5ff]">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-bold tracking-[-0.01em] text-[#f8fafc]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                      {item.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
