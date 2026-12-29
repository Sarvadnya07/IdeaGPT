import React from "react";
import Link from "next/link";
import { ArrowRight, Eye, Sparkles } from "lucide-react";
import { Show } from "@clerk/nextjs";
import { HeroProductDemo } from "./HeroProductDemo";

const TAXONOMY = [
  { label: "FACT", color: "#00e5ff", bg: "rgba(0,229,255,0.10)", border: "rgba(0,229,255,0.30)" },
  { label: "ESTIMATE", color: "#00c29a", bg: "rgba(0,194,154,0.10)", border: "rgba(0,194,154,0.30)" },
  { label: "INFERENCE", color: "#3b82f6", bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.32)" },
  { label: "RECOMMENDATION", color: "#7ef0d4", bg: "rgba(0,229,255,0.08)", border: "rgba(0,194,154,0.30)" },
] as const;

export function LandingHero() {
  return (
    <section id="product" className="relative overflow-hidden">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="lp-grid-bg absolute inset-0" />
        <div className="lp-ambient-drift absolute -top-40 left-[12%] h-[440px] w-[440px] rounded-full bg-[#00c29a]/[0.07] blur-[130px]" />
        <div className="absolute right-[6%] top-10 h-[460px] w-[460px] rounded-full bg-[#3b82f6]/[0.08] blur-[140px]" />
      </div>

      <div className="lp-container relative z-10 grid grid-cols-1 items-center gap-12 pb-16 pt-14 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-24">
        {/* Left column */}
        <div className="lg:col-span-6">
          <p className="lp-eyebrow lp-rise inline-flex items-center gap-2.5 rounded-full border border-slate-400/15 bg-[#111927]/80 px-3.5 py-1.5">
            <span className="lp-pulse-dot h-1.5 w-1.5 rounded-full bg-[#00e5ff]" aria-hidden="true" />
            <span>IDEA • EVIDENCE • REASONING • DECISION</span>
          </p>

          <h1 className="lp-rise lp-delay-1 mt-6 text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] text-[#f8fafc] sm:text-5xl lg:text-[58px]">
            Transform Ideas Into{" "}
            <span className="lp-gradient-text">Structured Decisions.</span>
          </h1>

          <p className="lp-rise lp-delay-2 mt-6 max-w-xl text-[15px] leading-relaxed text-[#a3b0c2] sm:text-base">
            IdeaGPT evaluates startup concepts using evidence-backed research,
            multi-agent reasoning, and deterministic evaluation to convert raw
            ideas into actionable intelligence.
          </p>

          <div className="lp-rise lp-delay-3 mt-8 flex flex-wrap items-center gap-3">
            <Show when="signed-out">
              <Link href="/sign-up" className="lp-btn-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard" className="lp-btn-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Go to Workspace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Show>
            <Link href="#how-it-works" className="lp-btn-secondary">
              <Eye className="h-4 w-4 text-[#a3b0c2]" aria-hidden="true" />
              <span>See How It Works</span>
            </Link>
          </div>

          {/* Intelligence taxonomy */}
          <div className="lp-rise lp-delay-4 mt-10 border-t border-slate-400/10 pt-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#718096]">
              Intelligence Taxonomy
            </p>
            <ul className="mt-3 flex flex-wrap items-center gap-2">
              {TAXONOMY.map((item) => (
                <li
                  key={item.label}
                  className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-bold tracking-wide"
                  style={{
                    color: item.color,
                    backgroundColor: item.bg,
                    borderColor: item.border,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column: product demonstration */}
        <div className="lp-rise lp-delay-2 lg:col-span-6">
          <HeroProductDemo />
        </div>
      </div>
    </section>
  );
}
