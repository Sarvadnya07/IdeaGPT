import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PublicPageLayout } from "@/components/layout/PublicPageLayout";

export const metadata = {
  title: "FAQ — IdeaGPT",
  description:
    "Common questions about IdeaGPT plans, AI evaluations, evidence tagging, exports, providers and data handling.",
};

const faqs = [
  {
    question: "What does IdeaGPT actually do?",
    answer:
      "IdeaGPT helps founders, product managers and engineers evaluate startup concepts with structured reasoning and turn validated ideas into actionable technical plans. It combines AI evaluation, optional web-grounded research, and planning outputs such as roadmaps, architecture blueprints, PRDs, pitch decks and reports.",
  },
  {
    question: "What is included in the free Starter plan?",
    answer:
      "Starter is free and includes the core workflow: idea evaluation, market, competitor and risk research, planning outputs, idea comparison, saved report history for recent evaluations, Markdown and JSON exports, and BYOK key management. It is intended for individual founders with reasonable workspace limits.",
  },
  {
    question: "When do I need a paid plan?",
    answer:
      "Paid plans increase workspace limits, evaluation throughput, team features and support. The exact limits are listed on the Pricing page. Until billing infrastructure is live, the paid tiers describe the intended product surface rather than an active subscription.",
  },
  {
    question: "How are evaluation scores decided?",
    answer:
      "Scores come from deterministic evaluation rules and structured synthesis. Where meaningful, the product shows provenance so you can tell user input, deterministic calculations, research evidence and model inference apart.",
  },
  {
    question: "How reliable is the research?",
    answer:
      "Grounded research is strongest when external sources are available and verifiable. IdeaGPT tags claims with an evidence taxonomy: Fact, Estimate, Inference and Recommendation. When research providers are unavailable, the product switches to deterministic modeling and labels claims more conservatively.",
  },
  {
    question: "Do I need my own API keys?",
    answer:
      "No. You can start with the platform-provided route, or add your own encrypted API keys in Settings for personal quota control. BYOK keys are encrypted server-side and never exposed in plaintext in the browser.",
  },
  {
    question: "Which AI providers are supported?",
    answer:
      "The platform routes through a provider-agnostic backend supporting providers such as Groq, OpenAI, Google Gemini and Ollama, plus Tavily for web-grounded research. The exact active set depends on your configuration and environment.",
  },
  {
    question: "Can I compare multiple ideas at once?",
    answer:
      "Yes. You can compare 2 to 5 ideas within a project side-by-side and review dimensional breakdowns.",
  },
  {
    question: "What can I export?",
    answer:
      "Completed evaluations can be exported as Markdown or JSON from the Reports workspace. Some planning surfaces also support copy-to-clipboard and structured export workflows.",
  },
  {
    question: "Is my data shared with other users?",
    answer:
      "No. Projects, ideas and evaluations are isolated by authenticated user identity at the API layer, so users can only access their own workspaces.",
  },
  {
    question: "Is IdeaGPT suitable for regulated or sensitive information?",
    answer:
      "Use caution. IdeaGPT is an actively developed engineering platform and does not currently claim regulated certifications. Do not submit regulated personal health data, payment card numbers or classified trade secrets into AI prompts. See the Security Overview for details.",
  },
  {
    question: "Is IdeaGPT open source?",
    answer:
      "Yes. The source code is distributed under the MIT License in the official GitHub repository, so you can inspect the architecture and self-host it.",
  },
];

export default function FaqPage() {
  return (
    <PublicPageLayout>
      <div className="space-y-10">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            FAQ
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Frequently asked <span className="text-[#00C29A]">questions</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            Quick answers about plans, evaluations, evidence tagging, providers,
            exports and data handling. If something is missing, open an issue on
            GitHub.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <article
              key={faq.question}
              className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-5 sm:p-6 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-start gap-3">
                <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-400/10 border border-amber-400/25 px-2 py-0.5 rounded shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="space-y-2">
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    {faq.question}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <section className="rounded-2xl bg-gradient-to-r from-[#0C0C10] via-[#0E1520] to-[#0A1A1E] border border-zinc-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-white">
              Still have a question?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Browse the docs or ask on GitHub Issues.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 rounded-xl bg-[#00C29A] hover:bg-[#00A58A] px-4 py-2.5 text-xs font-bold text-zinc-950 transition-colors"
            >
              Read Docs
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#141418] border border-zinc-800 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors"
            >
              GitHub Issues
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </PublicPageLayout>
  );
}
