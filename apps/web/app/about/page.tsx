import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  Boxes,
  FileText,
  GitCompare,
  Layers,
  Lock,
  Map,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { IdeaGPTLogo } from "@/components/brand/IdeaGPTLogo";

export const metadata = {
  title: "About — IdeaGPT",
  description:
    "About IdeaGPT: an open-source, AI-powered product validation and technical planning workspace built for founders, product managers, and engineers.",
};

const PRINCIPLES = [
  {
    title: "Evidence over guesswork",
    desc: "Every evaluation separates sourced facts, estimates, inferences, and recommendations so you know what is verified and what is assumed.",
    icon: ShieldCheck,
  },
  {
    title: "One connected workspace",
    desc: "Instead of bouncing between notes, spreadsheets, and ad-hoc chat prompts, keep evaluations, comparisons, specs, and roadmaps in isolated projects.",
    icon: Boxes,
  },
  {
    title: "Open & provider-agnostic",
    desc: "MIT-licensed and BYOK-ready. Route across Groq, OpenAI, Gemini, Ollama, and Tavily with your own encrypted API keys.",
    icon: Lock,
  },
];

const AUDIENCES = [
  {
    title: "Startup Founders",
    desc: "Pressure-test raw theses, surface risks early, and prepare scorecards and pitch decks before committing months of build time.",
    cta: "Evaluate an idea",
    href: "/ai-analysis",
  },
  {
    title: "Product Managers",
    desc: "Structure PRDs, compare competing initiatives side by side, document assumptions, and generate phased milestone roadmaps.",
    cta: "Open PRD generator",
    href: "/prd-generator",
  },
  {
    title: "Engineers & Tech Leads",
    desc: "Evaluate 5-layer stack trade-offs, system topologies, API contracts, and execution complexity before writing boilerplate.",
    cta: "Explore blueprints",
    href: "/architecture",
  },
  {
    title: "Students & Innovation Teams",
    desc: "Standardize concept evaluation with repeatable rubrics, isolated workspaces, and exportable Markdown or JSON reports.",
    cta: "Compare ideas",
    href: "/compare",
  },
];

const CAPABILITIES = [
  {
    label: "Idea Evaluation Core",
    desc: "Multi-dimensional deterministic scoring with strengths, weaknesses, and version history.",
    icon: BrainCircuit,
  },
  {
    label: "Evidence-Grounded Research",
    desc: "Market, competitor, and risk research panels with explicit source citations and confidence tags.",
    icon: Sparkles,
  },
  {
    label: "Side-by-Side Comparison",
    desc: "Compare 2 to 5 startup concepts with score deltas, rankings, and dimension breakdowns.",
    icon: GitCompare,
  },
  {
    label: "Strategy Lab",
    desc: "Assumption priority tables, scenario modeling, trade-off matrices, and decision gates.",
    icon: Target,
  },
  {
    label: "Tech Stack & Blueprints",
    desc: "Frontend, backend, database, AI, and DevOps recommendations paired with Mermaid diagrams.",
    icon: Layers,
  },
  {
    label: "PRDs, Decks & Roadmaps",
    desc: "Generate product requirement documents, 10-slide outlines, and milestone task trackers.",
    icon: Map,
  },
];

const STACK = [
  { layer: "Frontend", tech: "Next.js 16, React 19, TypeScript, Tailwind CSS" },
  { layer: "Backend", tech: "FastAPI, Python 3.12, SQLAlchemy, Alembic" },
  { layer: "Data & Cache", tech: "PostgreSQL (asyncpg), Redis" },
  { layer: "Auth & Isolation", tech: "Clerk JWT (RS256) + tenant-scoped queries" },
  { layer: "AI Routing", tech: "Groq, OpenAI, Gemini, Ollama, Tavily (BYOK)" },
  { layer: "License", tech: "Open source under the MIT License" },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-zinc-800/70">
          <div
            className="hero-dot-grid absolute inset-x-0 top-0 h-[420px] pointer-events-none opacity-55"
            aria-hidden="true"
          />
          <div className="page-shell relative z-10 py-16 sm:py-24">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                About IdeaGPT
              </div>
              <h1 className="text-[clamp(2rem,4vw,3.5rem)] font-extrabold tracking-tight text-white leading-[1.08]">
                Built so good ideas get{" "}
                <span className="text-[#00C29A]">rigor before code.</span>
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
                Moving from a raw concept to a technical roadmap usually means
                bouncing between scattered notes, spreadsheets, research tabs,
                and unstructured chat prompts. IdeaGPT unifies those steps into
                one isolated workspace built for structured decisions.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C29A] hover:bg-[#00A58A] text-zinc-950 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
                >
                  Open Workspace
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <a
                  href="https://github.com/Sarvadnya07/IdeaGPT"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141418] border border-zinc-800 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
                >
                  Explore on GitHub
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="page-shell py-14 sm:py-16 border-b border-zinc-800/70">
          <div className="max-w-2xl mb-10 space-y-2">
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
              Why IdeaGPT Exists
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Three principles behind every screen.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-[#0D0D10] border border-zinc-800/80 space-y-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Who It Is For */}
        <section className="page-shell py-14 sm:py-16 border-b border-zinc-800/70">
          <div className="max-w-2xl mb-10 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Who It Is For
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Designed for builders making real bets.
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {AUDIENCES.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group p-5 rounded-2xl bg-[#0D0D10] border border-zinc-800/80 hover:border-[#00C29A]/50 transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
              >
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-[#00C29A] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono text-[#00C29A]">
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Capabilities + Evidence Taxonomy */}
        <section className="page-shell py-14 sm:py-16 border-b border-zinc-800/70 space-y-12">
          <div>
            <div className="max-w-2xl mb-10 space-y-2">
              <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                Inside The Platform
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                From thesis to executable artifact.
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.label}
                    className="p-5 rounded-xl bg-[#0D0D10] border border-zinc-800/80 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#00C29A] shrink-0" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-white">{cap.label}</h3>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {cap.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#0D0D10] border border-zinc-800/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1 max-w-lg">
              <h3 className="text-sm font-bold text-white">
                Intelligence Taxonomy
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                AI-generated outputs should always be verified. IdeaGPT labels
                claims explicitly so you can distinguish grounded facts from
                estimates and strategic recommendations.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-md bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF] text-[10px] font-mono font-bold">
                FACT
              </span>
              <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-mono font-bold">
                ESTIMATE
              </span>
              <span className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/30 text-blue-300 text-[10px] font-mono font-bold">
                INFERENCE
              </span>
              <span className="px-2.5 py-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-mono font-bold">
                RECOMMENDATION
              </span>
            </div>
          </div>
        </section>

        {/* Open & Transparent Stack */}
        <section className="page-shell py-14 sm:py-16 border-b border-zinc-800/70">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
                Open &amp; Transparent
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Built in the open on a modern, inspectable stack.
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                IdeaGPT is open source under the MIT License. Audit the code,
                self-host locally with Docker, or review our security and API
                documentation directly.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-semibold">
                <Link
                  href="/security"
                  className="inline-flex items-center gap-1.5 text-[#00C29A] hover:underline"
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Security Overview
                </Link>
                <Link
                  href="/docs"
                  className="inline-flex items-center gap-1.5 text-amber-400 hover:underline"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  Documentation
                </Link>
                <Link
                  href="/api-docs"
                  className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white hover:underline"
                >
                  API Reference
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#0D0D10] border border-zinc-800/80 divide-y divide-zinc-800/70">
              {STACK.map((row) => (
                <div
                  key={row.layer}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <span className="font-mono font-bold text-zinc-400 uppercase tracking-wider text-[10px]">
                    {row.layer}
                  </span>
                  <span className="text-zinc-200 font-medium sm:text-right">
                    {row.tech}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="page-shell py-14 sm:py-16">
          <div className="rounded-2xl bg-gradient-to-r from-[#0C0C10] via-[#0E1520] to-[#0A1A1E] border border-zinc-800 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Ready to pressure-test your next idea?
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Start with a free isolated workspace or bring your own API keys
                in Settings.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C29A] hover:bg-[#00A58A] text-zinc-950 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
              >
                Start Free
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/docs"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141418] border border-zinc-800 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
              >
                Read Docs
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full bg-[#060608] border-t border-zinc-800/80 py-10 text-xs text-zinc-400">
        <div className="page-shell grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8 md:gap-12">
          <div className="space-y-3 text-left">
            <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
            <p className="text-zinc-400 text-xs leading-relaxed max-w-md">
              &copy; {new Date().getFullYear()} IdeaGPT. AI-powered product
              validation and technical planning.
            </p>
            <p className="text-[11px] font-mono text-zinc-500">
              Open source · BYOK · MIT License
            </p>
            <p className="text-[11px] text-zinc-500">
              AI-generated outputs should be independently verified.
            </p>
          </div>

          <div className="space-y-2.5 text-left">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Product
            </h4>
            <div className="flex flex-col space-y-1.5">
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
            <div className="flex flex-col space-y-1.5">
              <Link href="/docs" className="hover:text-white transition-colors">
                Documentation
              </Link>
              <Link href="/api-docs" className="hover:text-white transition-colors">
                API Docs
              </Link>
              <Link href="/faq" className="hover:text-white transition-colors">
                FAQ
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Trust &amp; Legal
            </h4>
            <div className="flex flex-col space-y-1.5">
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
