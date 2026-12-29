import Link from "next/link";
import {

  ArrowRight,
  Lightbulb,
  GitCompare,
  FileText,
  Layers,
  KeyRound,
  BarChart3,
  Users2,
  ShieldAlert,
  Target,
  Map,
  Cpu,
  Presentation,
  FileCheck,
} from "lucide-react";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { IdeaGPTLogo } from "../../components/brand/IdeaGPTLogo";
import {
  getPlans,
  type PlanDefinition,
} from "@/lib/pricing-config";

export const metadata = {
  title: "Pricing — IdeaGPT",
  description:
    "Compare IdeaGPT Starter, Pro and Business plans. Evaluate startup ideas, compare concepts and generate technical plans with AI-backed workflows.",
};

const capabilityIcons: Record<string, React.ComponentType<{
  className?: string;
}>> = {
  evaluation: Lightbulb,
  compare: GitCompare,
  exports: FileCheck,
  architecture: Layers,
  roadmap: Map,
  prd: FileText,
  pitch: Presentation,
  techstack: Cpu,
  strategy: Target,
  investor: BarChart3,
  risk: ShieldAlert,
  competitors: Users2,
  research: BarChart3,
  byok: KeyRound,
  team: Users2,
};

function PlanCard({ plan }: { plan: PlanDefinition }) {
  return (
        <div
      className={`relative flex flex-col rounded-2xl border p-6 sm:p-8 ${
        plan.price === 0
          ? "border-emerald-500/40 bg-[#0C0C10]"
          : "border-zinc-800/80 bg-[#0B0B0D]"
      }`}
    >
      {plan.price === 0 ? (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-4 py-1 text-[10px] font-bold text-zinc-900 uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.4)]">
          Free
        </div>
      ) : plan.price === 299 ? (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full bg-[#00E5FF] px-4 py-1 text-[10px] font-bold text-zinc-900 uppercase tracking-wider shadow-[0_0_20px_rgba(0,229,255,0.4)]">
          Business
        </div>
      ) : null}

      <div className="mb-6 space-y-3">
        <div>
          <h3 className="text-lg font-bold text-white">{plan.name}</h3>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            {plan.tagline}
          </p>
        </div>

        <div className="flex items-baseline gap-1">
          {plan.price === 0 ? (
            <span className="text-3xl font-black text-white">Free</span>
          ) : (
            <>
              <span className="text-3xl font-black text-white">
                ${plan.price}
              </span>
              <span className="text-zinc-400 text-sm">
                /month
              </span>
            </>
          )}
        </div>

        <ul className="mt-2 space-y-0.5">
          {plan.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-xs text-zinc-300"
            >
              <span className="shrink-0 mt-0.5 text-zinc-500">—</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3 mt-auto">
        <Link
          href={plan.price === 0 ? "/sign-up" : "#contact"}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold transition-all active:scale-95 ${
            plan.price === 0
              ? "bg-zinc-800 text-white hover:bg-zinc-700"
              : "border border-zinc-800 text-zinc-200 hover:bg-zinc-800 hover:text-white"
          }`}
        >
          {plan.price === 0 ? "Get started" : "Contact Sales"}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}


function CapabilityRow({ title, items }: { title: string; items: string[] }) {
  const Icon = capabilityIcons[title.toLowerCase()] || Lightbulb;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <Icon className="w-4 h-4 text-[#00E5FF]" />
          {title}
        </h4>
      </div>
      <ul className="flex flex-col gap-2 text-xs text-zinc-300">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="shrink-0 mt-1 text-zinc-500">—</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
const capabilitySections = [
  {
    title: "Evaluation",
    items: [
      "Multi-dimensional idea scoring",
      "Strengths and vulnerabilities",
      "Deterministic scoring summaries",
      "Executive summary view",
    ],
  },
  {
    title: "Research",
    items: [
      "Market size and landscape research",
      "Competitor profiling",
      "Risk and regulatory analysis",
      "Source citations where available",
    ],
  },
  {
    title: "Planning",
    items: [
      "Milestone roadmaps",
      "Technical architecture blueprints",
      "Tech stack recommendations",
      "PRDs and pitch deck outlines",
    ],
  },
  {
    title: "Execution",
    items: [
      "Strategy Lab with scenario modeling",
      "Investor analysis and valuation ranges",
      "Recruiter and hiring blueprints",
      "GitHub codebase scaffolding",
    ],
  },
  {
    title: "Access",
    items: [
      "Encrypted BYOK key vault",
      "Multi-provider AI routing",
      "Private workspace isolation",
      "Markdown and JSON exports",
    ],
  },
];


export default function PricingPage() {
  const plans = getPlans();
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 sm:px-12 py-12 sm:py-16">
        <div className="mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-zinc-800 text-[#00E5FF]">
            Pricing & Plans
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Simple plans for serious{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00E5FF] to-[#3B82F6]">
              product decisions
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            IdeaGPT is free to start. Paid plans increase workspace limits,
            evaluation throughput and team features. All plans include the core
            evaluation, research and planning workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {plans.map((plan) => (
            <PlanCard key={plan.name} plan={plan} />
          ))}
        </div>

        <section className="mb-16">
          <div className="rounded-2xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-6">
              What is included across plans
            </h2>
            <div className="space-y-8">
              {capabilitySections.map((section) => (
                <CapabilityRow key={section.title} {...section} />
              ))}
            </div>
          </div>
        </section>

        <section className="mb-12">
          <div className="rounded-2xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-4">
              Billing frequency and changes
            </h2>
            <div className="space-y-4 text-sm text-zinc-300 leading-relaxed">
              <p>
                Starter is free forever for individual use. Pro and Business are
                shown with monthly pricing for clarity. Annual billing will be
                introduced only when billing infrastructure is live.
              </p>
              <p>
                Upgrade and downgrade flows will be available once billing is
                connected. Until then, plans describe the current product
                surface rather than an active subscription.
              </p>
              <p className="text-zinc-400">
                If you need limits or collaboration options that are not yet
                listed, open an issue on GitHub or sign up and leave a note in
                Settings.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <div className="rounded-2xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-4">
              Frequently asked questions
            </h2>
            <div className="space-y-6 text-sm">
              <div>
                <h3 className="font-bold text-white">Is IdeaGPT free to use?</h3>
                <p className="text-zinc-400 mt-1 leading-relaxed">
                  Yes. The Starter plan is free and includes the core evaluation,
                  research and planning workflows with reasonable limits for
                  individual founders.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  What happens when I hit an evaluation limit?
                </h3>
                <p className="text-zinc-400 mt-1 leading-relaxed">
                  Higher limits require a Pro or Business plan. Until billing is
                  live, limits describe the intended product surface and are
                  reviewed against actual usage.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Do I need my own API keys?
                </h3>
                <p className="text-zinc-400 mt-1 leading-relaxed">
                  No. You can start with the platform-provided route, or add your
                  own encrypted keys in Settings for personal quota control.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Are my project and evaluation data shared with other users?
                </h3>
                <p className="text-zinc-400 mt-1 leading-relaxed">
                  No. Workspace data is isolated by authenticated user identity at
                  the API layer. See the Privacy Policy and Security Overview for
                  details.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Can I export my work?
                </h3>
                <p className="text-zinc-400 mt-1 leading-relaxed">
                  Yes. Completed evaluations can be exported as Markdown or JSON
                  from the Reports workspace.
                </p>
              </div>
            </div>
          </div>
        </section>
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
