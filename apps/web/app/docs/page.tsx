import Link from "next/link";
import {
  LayoutDashboard,
  BrainCircuit,
  GitCompare,
  FileText,
  Layers,
  Map,
  KeyRound,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { PublicPageLayout } from "@/components/layout/PublicPageLayout";

export const metadata = {
  title: "Documentation — IdeaGPT",
  description:
    "Getting started guide, workflow overview, AI provider transparency, and workspace reference for IdeaGPT.",
};

const workflows = [
  {
    step: "01",
    icon: LayoutDashboard,
    title: "Create a Project Workspace",
    desc: "Start in your Dashboard and create a project to isolate your startup concept, drafts, evaluations, and reports.",
    href: "/projects/new",
    cta: "New Project",
  },
  {
    step: "02",
    icon: BrainCircuit,
    title: "Run AI Evaluation & Grounded Research",
    desc: "Submit your idea parameters in AI Analysis to run multi-dimensional scoring and optional web-grounded market, competitor, and risk research.",
    href: "/ai-analysis",
    cta: "Open AI Analysis",
  },
  {
    step: "03",
    icon: GitCompare,
    title: "Compare Concepts Side-by-Side",
    desc: "Benchmark 2 to 5 ideas within a project across completeness and evaluation dimensions to identify the strongest direction.",
    href: "/compare",
    cta: "Compare Ideas",
  },
  {
    step: "04",
    icon: Layers,
    title: "Plan Architecture & Roadmaps",
    desc: "Generate technical stacks, system blueprints, PRDs, pitch deck outlines, and phased milestone roadmaps.",
    href: "/roadmap",
    cta: "View Roadmaps",
  },
  {
    step: "05",
    icon: FileText,
    title: "Export Decision Reports",
    desc: "Preview completed evaluations in formatted view or raw JSON, copy to clipboard, or download Markdown (.md) and JSON (.json) files.",
    href: "/reports",
    cta: "Open Reports",
  },
];

export default function DocsPage() {
  return (
    <PublicPageLayout>
      <div className="space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Documentation
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Get started with <span className="text-[#00C29A]">IdeaGPT</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            Follow the five-step workspace workflow to turn a raw startup
            concept into an evidence-tagged evaluation, comparison matrix,
            technical blueprint, and exportable report.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-white">Core Workflow</h2>
          <div className="space-y-3">
            {workflows.map((wf) => {
              const Icon = wf.icon;
              return (
                <div
                  key={wf.step}
                  className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 hover:border-zinc-700 transition-colors p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center text-amber-400 shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] font-mono font-bold text-amber-400 tracking-wider">
                        STEP {wf.step}
                      </div>
                      <h3 className="text-sm font-bold text-white">{wf.title}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed max-w-xl">
                        {wf.desc}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={wf.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00C29A] hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A] rounded"
                  >
                    {wf.cta}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400" aria-hidden="true" />
            AI Providers &amp; BYOK Transparency
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            IdeaGPT routes tasks through a provider-agnostic FastAPI
            orchestrator supporting Groq, OpenAI, Google Gemini, and Ollama,
            plus Tavily for web-grounded research. You can inspect active
            providers on the AI Analysis page or manage encrypted personal API
            keys in{" "}
            <Link href="/settings" className="text-[#00C29A] hover:underline">
              Settings
            </Link>
            .
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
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
        </section>

        <section className="rounded-2xl bg-gradient-to-r from-[#0C0C10] via-[#0E1520] to-[#0A1A1E] border border-zinc-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Map className="w-4 h-4 text-[#00C29A]" aria-hidden="true" />
              API Reference &amp; Source Code
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              When running a backend instance, interactive OpenAPI / Swagger
              documentation is served at{" "}
              <code className="text-zinc-200 font-mono">/docs</code> on your
              configured backend host. Full architecture and setup guides live
              in the GitHub repository.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/api-docs"
              className="inline-flex items-center gap-2 rounded-xl bg-[#00C29A] hover:bg-[#00A58A] px-4 py-2.5 text-xs font-bold text-zinc-950 transition-colors"
            >
              API Docs
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#141418] border border-zinc-800 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors"
            >
              GitHub Repo
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </PublicPageLayout>
  );
}
