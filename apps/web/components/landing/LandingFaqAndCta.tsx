"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Minus, ArrowUpRight, ArrowRight } from "lucide-react";
import { Show } from "@clerk/nextjs";

const FAQS = [
  {
    q: "What is IdeaGPT?",
    a: "IdeaGPT is an AI-powered workspace for evaluating startup ideas and planning products. You submit an idea, then review structured evaluations, market and competitor analysis, SWOT and risk findings, strategic recommendations, roadmaps, architecture, PRDs, and pitch decks in one persistent project.",
  },
  {
    q: "How does AI evaluation work?",
    a: "IdeaGPT sends your idea through a structured evaluation workflow using the AI provider you configure, including bring-your-own-key providers. Outputs are separated into Facts, Estimates, Inferences, and Recommendations so you can see which claims are grounded and which are assumptions. AI outputs are not verified market research and should be checked before high-stakes decisions.",
  },
  {
    q: "What can users generate?",
    a: "From a project you can generate idea evaluations, market and competitor analysis, SWOT analysis, risk assessments, recommendations, business roadmaps, architecture blueprints, tech stack suggestions, PRDs, pitch decks, and exportable reports in Markdown or JSON. You can also compare ideas side by side.",
  },
  {
    q: "Who should use IdeaGPT?",
    a: "It is designed for startup founders, student entrepreneurs, product managers, indie hackers, and innovation teams who want a repeatable way to evaluate ideas and turn them into a structured plan.",
  },
  {
    q: "Which plans are available?",
    a: "IdeaGPT offers Starter (free, 3 evaluations per month, up to 3 active projects, bring your own AI keys), Pro ($49 per month, unlimited evaluations, 15 active projects, 3 simultaneous workers), and Business ($299 per month, unlimited projects, 8 simultaneous workers, and governance features). Online payment processing is not enabled yet; paid plans currently lead to the plan details page.",
  },
] as const;

export function LandingFaqAndCta() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <>
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="lp-section lp-hairline"
      >
        <div className="lp-container grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <p className="lp-eyebrow">FAQ</p>
            <h2
              id="faq-heading"
              className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
            >
              Common questions
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-[#a3b0c2]">
              Straight answers on how IdeaGPT works, what it generates, and how
              plans are structured.
            </p>
            <Link
              href="/faq"
              className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#00e5ff] transition-colors hover:text-white"
            >
              <span>Read the full FAQ</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-slate-400/10 overflow-hidden rounded-2xl border border-slate-400/10 bg-[#111927]/70">
              {FAQS.map((item, idx) => {
                const isOpen = openIdx === idx;
                const panelId = `faq-panel-${idx}`;
                return (
                  <div key={item.q}>
                    <h3>
                      <button
                        type="button"
                        id={`faq-trigger-${idx}`}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[#f8fafc] transition-colors hover:text-[#00e5ff] sm:px-6"
                      >
                        <span>{item.q}</span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-400/15 bg-[#0d121c] text-[#00c29a]">
                          {isOpen ? (
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={`faq-trigger-${idx}`}
                      hidden={!isOpen}
                      className="px-5 pb-5 sm:px-6"
                    >
                      <p className="max-w-2xl text-[14px] leading-relaxed text-[#a3b0c2]">
                        {item.a}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="final-cta-heading" className="lp-section lp-hairline">
        <div className="lp-container">
          <div className="relative overflow-hidden rounded-[14px] border border-[#00c29a]/20 bg-[#0d121c] px-6 py-12 text-center sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(0,194,154,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(59,130,246,0.16),transparent_55%)]"
            />
            <div className="lp-grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative mx-auto max-w-3xl">
              <p className="lp-eyebrow">Start with structure</p>
              <h2
                id="final-cta-heading"
                className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-5xl"
              >
                Your Next Big Idea Deserves{" "}
                <span className="lp-gradient-text">a Better Starting Point.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#a3b0c2]">
                Move beyond brainstorming. Evaluate, understand and develop your
                ideas with IdeaGPT.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Show when="signed-out">
                  <Link href="/sign-up" className="lp-btn-primary">
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link href="/dashboard" className="lp-btn-primary">
                    <span>Go to Workspace</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Show>
                <Link href="/docs" className="lp-btn-secondary">
                  Read Documentation
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
