"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Play,
  Eye,
  Target,
  BarChart3,
  Lightbulb,
  Check,
  ChevronDown,
} from "lucide-react";
import { Show } from "@clerk/nextjs";
import { IdeaGPTLogo } from "../components/brand/IdeaGPTLogo";
import { LandingHeader } from "../components/landing/LandingHeader";
import { HeroIntelligenceCard } from "../components/landing/HeroIntelligenceCard";
import { FeatureBento } from "../components/landing/FeatureBento";
import { WorkflowTimeline } from "../components/landing/WorkflowTimeline";
import { ScrollReveal } from "../components/landing/ScrollReveal";
import { DecisionSnapshotCard } from "../components/landing/DecisionSnapshotCard";
import { BrandIntroReveal } from "../components/landing/BrandIntroReveal";
import { getPlans } from "@/lib/pricing-config";

const faqs = [
  {
    q: "What is IdeaGPT?",
    a: "IdeaGPT is an AI decision intelligence workspace that turns raw startup or product concepts into structured evaluations, market and competitor analyses, SWOT and risk assessments, and actionable roadmaps.",
  },
  {
    q: "How does AI evaluation work?",
    a: "You submit a plain-language description of your idea. IdeaGPT analyzes it across structured rubrics — market demand, competitive density, technical feasibility, and risk — and surfaces transparent reasoning behind each score.",
  },
  {
    q: "What can I generate?",
    a: "You can generate viability scorecards, market analyses, SWOT and risk assessments, strategic recommendations, phased roadmaps, architecture blueprints, tech stack plans, PRDs, pitch decks, and investor reports.",
  },
  {
    q: "Who should use IdeaGPT?",
    a: "IdeaGPT is built for startup founders, student entrepreneurs, product managers, indie hackers, and corporate innovation teams who want structured validation before committing resources.",
  },
  {
    q: "Do I need my own AI API keys?",
    a: "You can start with the platform-provided route, or add your own encrypted keys in Settings for personal quota control. BYOK supports Groq, OpenAI, Gemini, Ollama, and Tavily.",
  },
  {
    q: "Are my project and evaluation data private?",
    a: "Yes. Workspace data is isolated by authenticated user identity at the API layer and is never used to train external models. See the Privacy Policy and Security page for details.",
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const plans = getPlans();

  const handleCardSpotlight = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30 overflow-x-hidden relative">
      {/* Subtle branded intro reveal (first visit per session, non-blocking) */}
      <BrandIntroReveal />
      {/* Top Announcement Banner */}
      <div
        id="updates"
        className="platform-banner-shimmer w-full bg-[#0B0B0E] border-b border-amber-400/20 py-2 z-50"
      >
        <div className="page-shell relative z-10 flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs text-zinc-300 text-center">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
          </span>
          <span className="font-mono font-bold text-amber-400 uppercase tracking-wider">
            PLATFORM:
          </span>
          <span className="text-zinc-300">
            Evidence-grounded research, multi-provider routing, and BYOK key management are available in the workspace.
          </span>
          <Link
            href="/docs"
            className="group text-amber-400 hover:text-amber-300 font-bold ml-1 inline-flex items-center gap-0.5 hover:underline"
          >
            <span>Read docs</span>
            <span
              className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              &rarr;
            </span>
          </Link>
        </div>
      </div>

      {/* Background ambient lighting using GPU-cheap radial gradients (avoids massive blur() repaint cost) */}
      <div className="hero-dot-grid absolute inset-x-0 top-0 h-[680px] pointer-events-none opacity-65" aria-hidden="true" />
      <div
        className="hero-glow-drift absolute top-0 left-1/4 w-[680px] h-[680px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(0,194,154,0.12) 0%, rgba(0,194,154,0.03) 45%, transparent 70%)" }}
        aria-hidden="true"
      />
      <div
        className="hero-glow-drift absolute top-1/3 right-10 w-[640px] h-[640px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(2,132,199,0.11) 0%, rgba(2,132,199,0.03) 45%, transparent 70%)", animationDelay: "-6s" }}
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/4 left-10 w-[560px] h-[560px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 65%)" }}
        aria-hidden="true"
      />

      {/* Navigation Header */}
      <LandingHeader />

      {/* Hero Section (2-Column Editorial — 5/7 split favoring video stage) */}
      <section id="product" className="page-shell pt-8 pb-12 lg:pt-12 lg:pb-16 xl:pt-14 xl:pb-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold bg-[#111115] border border-amber-400/25 text-zinc-200 tracking-wider shadow-inner">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>IDEA &rarr; EVIDENCE &rarr; REASONING &rarr; DECISION</span>
            </div>

            <h1 className="text-[clamp(2.25rem,3.9vw,3.75rem)] font-extrabold tracking-tight text-white leading-[1.06]">
              Transform Ideas Into{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00E5FF] to-[#3B82F6]">
                Structured Decisions.
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-zinc-400 leading-relaxed font-normal max-w-lg">
              IdeaGPT evaluates startup concepts using evidence-backed research,
              multi-agent reasoning, and deterministic evaluation to convert raw
              ideas into actionable intelligence.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Show when="signed-out">
                <Link
                  href="/sign-up"
                  className="btn-sheen flex items-center gap-2 px-6 py-3 text-xs font-bold text-zinc-950 bg-[#00C29A] hover:bg-[#00A58A] shadow-[0_0_25px_rgba(0,194,154,0.4)] hover:shadow-[0_0_32px_rgba(0,194,154,0.55)] rounded-xl"
                >
                  <Play className="w-3.5 h-3.5 fill-zinc-950" />
                  <span>Start Free</span>
                </Link>
              </Show>
              <Show when="signed-in">
                <Link
                  href="/dashboard"
                  className="btn-sheen flex items-center gap-2 px-7 py-3 text-xs font-bold text-zinc-950 bg-[#00C29A] hover:bg-[#00A58A] shadow-[0_0_25px_rgba(0,194,154,0.4)] hover:shadow-[0_0_32px_rgba(0,194,154,0.55)] rounded-xl"
                >
                  <Play className="w-3.5 h-3.5 fill-zinc-950" />
                  <span>Go to Workspace</span>
                </Link>
              </Show>
              <Link
                href="#how-it-works"
                className="btn-sheen flex items-center gap-2 px-5 py-3 text-xs font-semibold text-zinc-300 bg-[#141418] border border-zinc-800 hover:bg-zinc-800 hover:border-amber-400/40 hover:text-white rounded-xl"
              >
                <Eye className="w-4 h-4 text-zinc-400" />
                <span>See How It Works</span>
              </Link>
            </div>

            {/* Intelligence Taxonomy Badges */}
            <div className="pt-4 border-t border-zinc-800/60 space-y-2">
              <div className="text-[10px] font-mono font-bold tracking-widest text-zinc-500 uppercase">
                INTELLIGENCE TAXONOMY
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF] text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF]" />
                  <span>FACT</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span>ESTIMATE</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/30 text-blue-300 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  <span>INFERENCE</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  <span>RECOMMENDATION</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Product Preview Card */}
          <div className="lg:col-span-7 self-center w-full space-y-2">
            <HeroIntelligenceCard />
            <p className="text-[10px] font-mono text-zinc-500 text-right">
              Illustrative preview — live evaluations depend on your project input and configured provider.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <div className="cv-auto">
        <FeatureBento />
      </div>

      {/* How It Works — Looping 2D Workflow Timeline */}
      <div className="cv-auto">
        <WorkflowTimeline />
      </div>

      {/* Why IdeaGPT + Use Cases — combined compact single-screen section */}
      <section className="cv-auto page-shell py-12 lg:py-14 relative z-10">
        <ScrollReveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="space-y-2.5">
              <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                Why IdeaGPT
              </span>
              <h2 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold tracking-tight text-white leading-[1.1]">
                Built for founders who prefer rigor over guesswork.
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm">
                Replace scattered documents and generic chat threads with a
                repeatable analytical framework — from raw thesis to executable
                plan.
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-800/70 space-y-2">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                Built into every workspace
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-300">
                {[
                  "Evidence-labeled claims on every output",
                  "BYOK routing (Groq, OpenAI, Gemini, Ollama)",
                  "Tenant-isolated, persistent project history",
                  "Exportable PRDs, decks & technical plans",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#00C29A] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                title: "Structured decision-making",
                desc: "Every idea is scored against consistent rubrics — problem urgency, market density, feasibility, and execution complexity — so you can compare concepts objectively side by side.",
                tag: "Compare · Rubric · GO / PIVOT / VALIDATE",
                icon: BarChart3,
              },
              {
                title: "AI-assisted evaluation",
                desc: "Synthesize market dynamics, incumbent gaps, competitive positioning, and regulatory risks in minutes instead of weeks of manual desk research.",
                tag: "Market · Competitors · Risk Vectors",
                icon: Target,
              },
              {
                title: "Actionable business insights",
                desc: "Move straight from abstract validation to phased roadmaps, system architecture blueprints, tech stack trade-offs, and prioritized GTM next steps.",
                tag: "PRD · Architecture · 90-Day Roadmap",
                icon: Lightbulb,
              },
              {
                title: "Transparent evaluation workflows",
                desc: "Inspect the reasoning behind every score, risk flag, and recommendation. Claims are explicitly tagged so you can tell sourced facts from model estimates.",
                tag: "Fact · Estimate · Inference · Rec",
                icon: Eye,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  onMouseMove={handleCardSpotlight}
                  className="spotlight-card p-4 sm:p-5 rounded-xl bg-[#0D0D10] border border-zinc-800/80 hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                      <h3 className="text-sm font-bold text-white tracking-tight">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-zinc-800/60 text-[10px] font-mono text-zinc-500">
                    {item.tag}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact Use Cases row underneath */}
        <div className="mt-8 pt-6 border-t border-zinc-800/70">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
              Who builds with IdeaGPT
            </span>
            <span className="text-xs text-zinc-500">
              Designed for builders at every stage
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              {
                title: "Startup Founders",
                desc: "Pressure-test venture theses, spot distribution wedges, and prepare structured plans before fundraising or writing code.",
                output: "Evaluate an idea",
                href: "/ai-analysis",
              },
              {
                title: "Student Entrepreneurs",
                desc: "Turn hackathon concepts and capstone projects into structured, defensible plans with clear scope and market framing.",
                output: "Start a workspace",
                href: "/sign-up",
              },
              {
                title: "Product Managers",
                desc: "Evaluate new product lines, map incumbent gaps, and align engineering and leadership around scoped milestones.",
                output: "Open PRD generator",
                href: "/prd-generator",
              },
              {
                title: "Indie Hackers",
                desc: "Quickly filter multiple side-project ideas for demand and build complexity before committing nights and weekends.",
                output: "Build a roadmap",
                href: "/roadmap",
              },
              {
                title: "Innovation Teams",
                desc: "Standardize internal venture evaluation with isolated workspaces, repeatable rubrics, and shared decision history.",
                output: "Compare ideas",
                href: "/compare",
              },
            ].map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="spotlight-card group p-4 rounded-xl bg-[#0D0D10] border border-zinc-800/80 hover:border-[#00C29A]/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight group-hover:text-[#00C29A] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[10px] font-mono text-[#00C29A]/90">
                  <span>{item.output}</span>
                  <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* Pricing */}
      <section id="pricing" className="cv-auto page-shell py-14 lg:py-16 xl:py-20 relative z-10">
        <ScrollReveal>
        <div className="max-w-2xl mb-10">
          <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
            Pricing
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Transparent plans for solo builders and teams.
          </h2>
          <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
            IdeaGPT is free to start and works with your own AI provider keys
            (BYOK). Online payment processing is not enabled yet — paid plans
            currently show plan details. See the{" "}
            <Link href="/pricing" className="text-[#00E5FF] hover:underline">
              pricing page
            </Link>{" "}
            for full details.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => {
            const isFeatured = plan.name === "Pro";
            return (
              <div
                key={plan.name}
                onMouseMove={handleCardSpotlight}
                className={`spotlight-card group p-7 rounded-xl border flex flex-col justify-between relative transition-all duration-200 ease-out hover:-translate-y-1 hover:bg-[#111319] hover:border-[#00C29A]/60 hover:shadow-[0_0_32px_rgba(0,194,154,0.16),0_16px_40px_rgba(0,0,0,0.55)] focus-within:border-[#00C29A]/60 focus-within:shadow-[0_0_32px_rgba(0,194,154,0.16),0_16px_40px_rgba(0,0,0,0.55)] ${
                  isFeatured
                    ? "bg-[#111319] border-[#00C29A]/50 shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
                    : "bg-[#0D0D10] border-zinc-800/80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{plan.name}</h3>
                    {isFeatured && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-bold uppercase tracking-wider shrink-0 shadow-[0_0_16px_rgba(251,191,36,0.3)]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                    {plan.tagline}
                  </p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span
                      className={`text-4xl font-black tabular-nums transition-colors duration-200 ${
                        isFeatured ? "text-amber-400" : "text-white group-hover:text-amber-400"
                      }`}
                    >
                      ${plan.price}
                    </span>
                    <span className="text-xs text-zinc-500">/ month</span>
                  </div>
                  <ul className="mt-5 space-y-2">
                    {plan.features.slice(0, 4).map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-xs text-zinc-300"
                      >
                        <Check className="w-3.5 h-3.5 text-[#00C29A] shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={plan.price === 0 ? "/sign-up" : "/pricing"}
                  className={`mt-6 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold transition-all duration-200 active:scale-95 ${
                    isFeatured
                      ? "bg-[#00C29A] text-zinc-950 hover:bg-[#00A58A] shadow-[0_0_20px_rgba(0,194,154,0.28)]"
                      : "bg-[#141418] border border-zinc-800 text-zinc-200 group-hover:bg-[#00C29A] group-hover:border-[#00C29A] group-hover:text-zinc-950 group-hover:shadow-[0_0_20px_rgba(0,194,154,0.28)]"
                  }`}
                >
                  <span>{plan.price === 0 ? "Start Free" : "See Plan Details"}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            );
          })}
        </div>
        </ScrollReveal>
      </section>

      {/* FAQ */}
      <section id="faq" className="cv-auto page-shell py-14 lg:py-16 xl:py-20 relative z-10">
        <ScrollReveal>
        <div className="max-w-4xl mx-auto">
        <div className="mb-10 text-center space-y-3">
          <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
            FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Frequently asked questions
          </h2>
          <Link
            href="/faq"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00C29A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            Read the full FAQ
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={faq.q}
                className={`rounded-xl bg-[#0D0D10] border transition-colors duration-200 overflow-hidden ${
                  isOpen ? "border-[#00C29A]/40" : "border-zinc-800/80 hover:border-zinc-700"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                >
                  <span className={`text-sm font-bold transition-colors ${isOpen ? "text-amber-300" : "text-white"}`}>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-all duration-200 ${
                      isOpen ? "rotate-180 text-amber-400" : "text-zinc-400"
                    }`}
                  />
                </button>
                <div className="faq-panel" data-open={isOpen}>
                  <div className="faq-panel-inner">
                    <div className="px-5 pb-5 text-xs text-zinc-400 leading-relaxed">
                      {faq.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        </div>
        </ScrollReveal>
      </section>

      {/* Final CTA */}
      <section className="page-shell py-12 lg:py-16 relative z-10">
        <ScrollReveal>
        <div className="rounded-2xl bg-gradient-to-r from-[#0C0C10] via-[#0E1520] to-[#0A1A1E] border border-zinc-800 p-8 sm:p-12 relative overflow-hidden shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="absolute right-0 top-0 w-96 h-96 bg-[#00C29A]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-4 max-w-xl text-left relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-amber-400/10 border border-amber-400/30 text-amber-300">
              Free Workspace · Bring Your Own Keys
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Stop Guessing. Start Deciding.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Create a free workspace to evaluate ideas, compare concepts, and
              export technical plans. Connect your own AI provider API keys in
              Settings for personal quota control, or self-host under the MIT
              license.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Show when="signed-out">
                <Link
                  href="/sign-up"
                  className="btn-sheen flex items-center gap-2 px-6 py-3 text-xs font-bold text-zinc-950 bg-[#00C29A] hover:bg-[#00A58A] shadow-[0_0_20px_rgba(0,194,154,0.4)] hover:shadow-[0_0_30px_rgba(0,194,154,0.55)] rounded-xl"
                >
                  <Play className="w-3.5 h-3.5 fill-zinc-950" />
                  <span>Start Free</span>
                </Link>
              </Show>
              <Show when="signed-in">
                <Link
                  href="/dashboard"
                  className="btn-sheen flex items-center gap-2 px-7 py-3 text-xs font-bold text-zinc-950 bg-[#00C29A] hover:bg-[#00A58A] shadow-[0_0_20px_rgba(0,194,154,0.4)] hover:shadow-[0_0_30px_rgba(0,194,154,0.55)] rounded-xl"
                >
                  <Play className="w-3.5 h-3.5 fill-zinc-950" />
                  <span>Open Dashboard</span>
                </Link>
              </Show>
              <Link
                href="#how-it-works"
                className="btn-sheen flex items-center gap-2 px-5 py-3 text-xs font-semibold text-zinc-300 bg-[#141418] border border-zinc-800 hover:bg-zinc-800 hover:border-amber-400/40 hover:text-white rounded-xl"
              >
                <Eye className="w-4 h-4 text-zinc-400" />
                <span>See How It Works</span>
              </Link>
            </div>
          </div>

          {/* Right: Interactive Decision Snapshot card (GO / VALIDATE / PIVOT + tilt + sheen) */}
          <DecisionSnapshotCard />
        </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="w-full bg-[#060608] border-t border-zinc-800/80 py-10 lg:py-12 text-xs text-zinc-400 relative z-10">
        <div className="page-shell grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8 md:gap-12">
          <div className="space-y-3 text-left">
            <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
            <p className="text-zinc-400 text-xs leading-relaxed max-w-md">
              &copy; {new Date().getFullYear()} IdeaGPT. AI-powered product validation and technical planning.
            </p>
            <p className="text-[11px] font-mono text-zinc-500">
              Open source · BYOK · MIT License
            </p>
            <p className="text-[11px] text-zinc-500">
              AI-generated outputs should be independently verified.
            </p>
            <div className="flex items-center gap-4 pt-2 text-zinc-400">
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-400 transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-400 transition-colors"
              >
                Issues &amp; Support
              </a>
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Product
            </h4>
            <div className="flex flex-col space-y-1.5 text-zinc-400">
              <Link href="/dashboard" className="hover:text-white transition-colors">
                Workspace
              </Link>
              <Link href="/about" className="hover:text-white transition-colors">
                About
              </Link>
              <Link href="/pricing" className="hover:text-white transition-colors">
                Pricing
              </Link>
              <Link href="/changelog" className="hover:text-white transition-colors">
                Changelog
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Resources
            </h4>
            <div className="flex flex-col space-y-1.5 text-zinc-400">
              <Link href="/docs" className="hover:text-white transition-colors">
                Documentation
              </Link>
              <Link href="/api-docs" className="hover:text-white transition-colors">
                API Docs
              </Link>
              <Link href="/faq" className="hover:text-white transition-colors">
                FAQ
              </Link>
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT/blob/main/README.md"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Setup &amp; Self-Hosting
              </a>
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Trust &amp; Legal
            </h4>
            <div className="flex flex-col space-y-1.5 text-zinc-400">
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/security" className="hover:text-white transition-colors">
                Security
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
