import Link from "next/link";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { IdeaGPTLogo } from "../../components/brand/IdeaGPTLogo";

export const metadata = {
  title: "FAQ — IdeaGPT",
  description:
    "Common questions about IdeaGPT plans, AI evaluations, evidence tagging, exports, providers and data handling.",
};

const faqs = [
  {
    question: "What does IdeaGPT actually do?",
    answer: (
      <>
        IdeaGPT helps founders, product managers and engineers evaluate startup
        concepts with structured reasoning and turn validated ideas into
        actionable technical plans. It combines AI evaluation, optional web-grounded
        research, and planning outputs such as roadmaps, architecture blueprints,
        PRDs, pitch decks and reports.
      </>
    ),
  },
  {
    question: "What is included in the free Starter plan?",
    answer: (
      <>
        Starter is free and includes the core workflow: idea evaluation,
        market, competitor and risk research, planning outputs, idea comparison,
        saved report history for recent evaluations, Markdown and JSON exports,
        and BYOK key management. It is intended for individual founders with
        reasonable workspace limits.
      </>
    ),
  },
  {
    question: "When do I need a paid plan?",
    answer: (
      <>
        Paid plans increase workspace limits, evaluation throughput, team
        features and support. The exact limits are listed on the Pricing page.
        Until billing infrastructure is live, the paid tiers describe the
        intended product surface rather than an active subscription.
      </>
    ),
  },
  {
    question: "How are evaluation scores decided?",
    answer: (
      <>
        Scores come from deterministic evaluation rules and structured
        synthesis. They are not arbitrary vibes. Where meaningful, the product
        shows provenance so you can tell user input, deterministic
        calculations, research evidence and model inference apart.
      </>
    ),
  },
  {
    question: "How reliable is the research?",
    answer: (
      <>
        Grounded research is strongest when external sources are available and
        verifiable. IdeaGPT tags claims with an evidence taxonomy: Fact,
        Estimate, Inference and Recommendation. When research providers are
        unavailable, the product switches to deterministic modeling and labels
        claims more conservatively.
      </>
    ),
  },
  {
    question: "Do I need my own API keys?",
    answer: (
      <>
        No. You can start with the platform-provided route, or add your own
        encrypted API keys in Settings for personal quota control. BYOK keys
        are encrypted server-side and never exposed in plaintext in the
        browser.
      </>
    ),
  },
  {
    question: "Which AI providers are supported?",
    answer: (
      <>
        The platform routes through a provider-agnostic backend supporting
        providers such as Groq, OpenAI, Google Gemini and Ollama, plus Tavily
        for web-grounded research. The exact active set depends on your
        configuration and environment.
      </>
    ),
  },
  {
    question: "Can I compare multiple ideas at once?",
    answer: (
      <>
        Yes. You can compare multiple ideas within a project side-by-side and
        review dimensional breakdowns. The number of ideas you can compare at
        once depends on your plan.
      </>
    ),
  },
  {
    question: "What can I export?",
    answer: (
      <>
        Completed evaluations can be exported as Markdown or JSON from the
        Reports workspace. Some planning surfaces also support copy-to-clipboard
        and structured export workflows.
      </>
    ),
  },
  {
    question: "Is my data shared with other users?",
    answer: (
      <>
        No. Projects, ideas and evaluations are isolated by authenticated user
        identity at the API layer, so users can only access their own
        workspaces.
      </>
    ),
  },
  {
    question: "Is IdeaGPT suitable for regulated or sensitive information?",
    answer: (
      <>
        Use caution. IdeaGPT is an actively developed engineering platform and
        does not currently claim regulated certifications. Do not submit
        regulated personal health data, payment card numbers or classified trade
        secrets into AI prompts. See the Security Overview for details.
      </>
    ),
  },
  {
    question: "Is IdeaGPT open source?",
    answer: (
      <>
        Yes. The source code is distributed under the MIT License in the
        official GitHub repository, so you can inspect the architecture and
        self-host it.
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-12 py-12 sm:py-16">
        <div className="mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-zinc-800 text-[#00E5FF]">
            FAQ
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Frequently asked questions
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            Quick answers about plans, evaluations, evidence tagging, providers,
            exports and data handling. If something is missing, open an issue on
            GitHub.
          </p>
        </div>

        <div className="space-y-2">
          {faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-5"
            >
              <h3 className="text-base font-bold text-white">{faq.question}</h3>
              <div className="mt-2 text-sm text-zinc-300 leading-relaxed">
                {faq.answer}
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="w-full bg-[#060608] border-t border-zinc-800/80 px-6 sm:px-12 py-10 text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8 md:gap-12">
          <div className="space-y-3 text-left">
            <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
            <p className="text-zinc-400 text-xs leading-relaxed max-w-md">
              &copy; {new Date().getFullYear()} IdeaGPT. AI-powered product
              validation and technical planning.
            </p>
            <div className="flex items-center gap-4 pt-2 text-zinc-400">
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00E5FF] transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00E5FF] transition-colors"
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
