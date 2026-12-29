import React from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const USE_CASES = [
  {
    index: "01",
    audience: "Startup Founders",
    headline: "Pressure-test the idea before you build the company.",
    desc: "Turn an early concept into a structured evaluation with market context, risks, and a phased roadmap you can share with co-founders or advisors.",
    href: "/ai-analysis",
    linkLabel: "Evaluate an idea",
    accent: "#00c29a",
  },
  {
    index: "02",
    audience: "Student Entrepreneurs",
    headline: "Learn to reason about business ideas, not just pitch them.",
    desc: "Use evidence labels and structured scoring to separate real market signals from assumptions. Export reports for courses, competitions, or incubators.",
    href: "/sign-up",
    linkLabel: "Start a workspace",
    accent: "#00e5ff",
  },
  {
    index: "03",
    audience: "Product Managers",
    headline: "Bring structured analysis to every new initiative.",
    desc: "Compare options, map SWOT and risks, and generate a PRD or architecture outline before the next planning review.",
    href: "/prd-generator",
    linkLabel: "Open PRD generator",
    accent: "#3b82f6",
  },
  {
    index: "04",
    audience: "Indie Hackers",
    headline: "Find the narrowest path to something people want.",
    desc: "Evaluate small bets quickly, see execution risks early, and turn the strongest idea into a lean roadmap without long discovery cycles.",
    href: "/roadmap",
    linkLabel: "Build a roadmap",
    accent: "#00c29a",
  },
  {
    index: "05",
    audience: "Innovation Teams",
    headline: "Give every proposal a consistent evaluation standard.",
    desc: "Use the same evidence-oriented workflow across team ideas so decisions rest on shared criteria instead of the loudest voice.",
    href: "/compare",
    linkLabel: "Compare ideas",
    accent: "#00e5ff",
  },
] as const;

export function LandingUseCases() {
  return (
    <section aria-labelledby="usecases-heading" className="lp-section lp-hairline">
      <div className="lp-container">
        <div className="mb-12 max-w-2xl">
          <p className="lp-eyebrow">Use cases</p>
          <h2
            id="usecases-heading"
            className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
          >
            Built for people who take ideas seriously.
          </h2>
        </div>

        <div className="divide-y divide-slate-400/10 border-y border-slate-400/10">
          {USE_CASES.map((item) => (
            <article
              key={item.index}
              className="group grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-start md:gap-8"
            >
              <div className="md:col-span-3">
                <span className="font-mono text-xs font-bold tracking-[0.16em]" style={{ color: item.accent }}>
                  {item.index}
                </span>
                <h3 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-[#f8fafc]">
                  {item.audience}
                </h3>
              </div>
              <div className="md:col-span-5">
                <p className="text-[16px] font-medium leading-snug tracking-[-0.015em] text-[#f8fafc]">
                  {item.headline}
                </p>
              </div>
              <div className="md:col-span-4">
                <p className="text-[13px] leading-relaxed text-[#a3b0c2]">{item.desc}</p>
                <Link
                  href={item.href}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors hover:text-white"
                  style={{ color: item.accent }}
                >
                  {item.linkLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
