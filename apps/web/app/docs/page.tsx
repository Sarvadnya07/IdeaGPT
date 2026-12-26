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
} from "lucide-react";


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
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Documentation</h1>
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">Core Workflow</h2>
        <div className="space-y-3">
          {workflows.map((wf) => {
            const Icon = wf.icon;
            return (
              <div
                key={wf.step}
                className="rounded-xl bg-[#0D0D10] border border-zinc-800/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#00C29A]/10 border border-[#00C29A]/25 flex items-center justify-center text-[#00E5FF] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-zinc-400">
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
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00E5FF] hover:text-white transition-colors shrink-0"
                >
                  {wf.cta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 rounded-xl bg-[#0D0D10] border border-zinc-800/80 p-6">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#00E5FF]" />
          AI Providers &amp; BYOK Transparency
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          IdeaGPT routes tasks through a provider-agnostic FastAPI orchestrator
          supporting Groq, OpenAI, Google Gemini, and Ollama, plus Tavily for
          web-grounded research. You can inspect active providers on the AI
          Analysis page or manage encrypted personal API keys in{" "}
          <Link href="/settings" className="text-[#00E5FF] hover:underline">
            Settings
          </Link>
          .
        </p>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Every insight in grounded research is tagged with an evidence taxonomy:{" "}
          <span className="text-[#00E5FF] font-semibold">FACT</span>,{" "}
          <span className="text-amber-300 font-semibold">ESTIMATE</span>,{" "}
          <span className="text-blue-300 font-semibold">INFERENCE</span>, or{" "}
          <span className="text-purple-300 font-semibold">RECOMMENDATION</span>.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Map className="w-4 h-4 text-[#00E5FF]" />
          API Reference &amp; Source Code
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          When running a backend instance, interactive OpenAPI / Swagger
          documentation is served at <code>/docs</code> on your configured
          backend host.
          Full architecture, setup, and contribution guides live in the{" "}
          <a
            href="https://github.com/Sarvadnya07/IdeaGPT"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00E5FF] hover:underline"
          >
            IdeaGPT GitHub repository
          </a>
          .
        </p>
      </section>
    </div>
  );
}

// Design note: this page was shipped from a checkpoint speculative branch that used
// an InfoPageLayout wrapper. The wrapper is not part of the current tracked UI surface,
// so this route now renders a minimal documentation page. Landing-style pages that
// still reference InfoPageLayout (about/privacy/security/terms) are blocked by a
// broken import and are excluded from this recovery pass.
