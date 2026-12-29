import Link from "next/link";
import {
  ArrowRight,
  Check,
  Lightbulb,
  KeyRound,
  BarChart3,
  Target,
  Map,
} from "lucide-react";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { IdeaGPTLogo } from "../../components/brand/IdeaGPTLogo";
import { getPlans, type PlanDefinition } from "@/lib/pricing-config";

export const metadata = {
  title: "Pricing — IdeaGPT",
  description:
    "Compare IdeaGPT Starter, Pro and Business plans. Evaluate startup ideas, compare concepts and generate technical plans with AI-backed workflows.",
};

const capabilityIcons: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  evaluation: Lightbulb,
  research: BarChart3,
  planning: Map,
  execution: Target,
  access: KeyRound,
};

function PlanCard({ plan }: { plan: PlanDefinition }) {
  const isStarter = plan.price === 0;
  const isPro = plan.name === "Pro";
  const isBusiness = plan.name === "Business";

  return (
    <div
      className={`relative flex flex-col rounded-2xl border p-6 sm:p-8 transition-colors ${
        isPro
          ? "border-[#00C29A]/50 bg-[#111319] shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
          : "border-zinc-800/80 bg-[#0D0D10]"
      }`}
    >
      <div className="mb-6 space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-white">{plan.name}</h3>
            {isStarter && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider shrink-0">
                Free
              </span>
            )}
            {isPro && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-bold uppercase tracking-wider shrink-0 shadow-[0_0_16px_rgba(251,191,36,0.3)]">
                Recommended
              </span>
            )}
            {isBusiness && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                Enterprise
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {plan.tagline}
          </p>
        </div>

        <div className="flex items-baseline gap-1">
          {isStarter ? (
            <span className="text-3xl font-black text-white tabular-nums">
              $0
            </span>
          ) : (
            <span
              className={`text-3xl font-black tabular-nums ${
                isPro ? "text-amber-400" : "text-white"
              }`}
            >
              ${plan.price}
            </span>
          )}
          <span className="text-zinc-500 text-xs">/ month</span>
        </div>

        <ul className="pt-2 space-y-2">
          {plan.features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed"
            >
              <Check
                className="w-3.5 h-3.5 text-[#00C29A] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-zinc-800/60">
        <Link
          href={isStarter ? "/sign-up" : "#contact"}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A] ${
            isPro
              ? "bg-[#00C29A] text-zinc-950 hover:bg-[#00A58A]"
              : isStarter
                ? "bg-zinc-800 text-white hover:bg-zinc-700"
                : "border border-zinc-700 text-zinc-200 hover:bg-zinc-800 hover:text-white"
          }`}
        >
          {isStarter ? "Get started" : "Contact Sales"}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function CapabilityRow({ title, items }: { title: string; items: string[] }) {
  const Icon = capabilityIcons[title.toLowerCase()] || Lightbulb;
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 py-5 first:pt-0 last:pb-0">
      <div className="md:col-span-4">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <Icon className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
          {title}
        </h4>
      </div>
      <ul className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-zinc-300">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check
              className="w-3.5 h-3.5 text-[#00C29A] shrink-0 mt-0.5"
              aria-hidden="true"
            />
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

      <main className="flex-1 page-shell py-12 sm:py-16">
        <div className="mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Pricing &amp; Plans
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Simple plans for serious{" "}
            <span className="text-[#00C29A]">product decisions</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            IdeaGPT is free to start and works with your own AI provider keys
            (BYOK). Online payment processing is not enabled yet — paid plans
            currently show the intended product surface.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 items-stretch">
          {plans.map((plan) => (
            <PlanCard key={plan.name} plan={plan} />
          ))}
        </div>

        <section className="mb-12">
          <div className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-6">
              What is included across plans
            </h2>
            <div className="divide-y divide-zinc-800/70">
              {capabilitySections.map((section) => (
                <CapabilityRow key={section.title} {...section} />
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="mb-12 scroll-mt-24">
          <div className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-bold text-white">
              Billing frequency and changes
            </h2>
            <div className="space-y-4 text-sm text-zinc-300 leading-relaxed max-w-3xl">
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
                Need higher limits or team collaboration? Open an issue on{" "}
                <a
                  href="https://github.com/Sarvadnya07/IdeaGPT/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:underline font-medium"
                >
                  GitHub Issues
                </a>{" "}
                or start with a free workspace in{" "}
                <Link
                  href="/sign-up"
                  className="text-[#00C29A] hover:underline font-medium"
                >
                  Sign Up
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <section className="mb-4">
          <div className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h2 className="text-xl font-bold text-white">
                Frequently asked questions
              </h2>
              <Link
                href="/faq"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#00C29A] hover:underline"
              >
                Read the full FAQ
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-bold text-white">Is IdeaGPT free to use?</h3>
                <p className="text-zinc-400 mt-1 leading-relaxed text-xs">
                  Yes. The Starter plan is free and includes the core evaluation,
                  research and planning workflows with reasonable limits for
                  individual founders.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  What happens when I hit an evaluation limit?
                </h3>
                <p className="text-zinc-400 mt-1 leading-relaxed text-xs">
                  Higher limits require a Pro or Business plan. Until billing is
                  live, limits describe the intended product surface and are
                  reviewed against actual usage.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Do I need my own API keys?
                </h3>
                <p className="text-zinc-400 mt-1 leading-relaxed text-xs">
                  No. You can start with the platform-provided route, or add your
                  own encrypted keys in Settings for personal quota control.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">
                  Are my project and evaluation data shared with other users?
                </h3>
                <p className="text-zinc-400 mt-1 leading-relaxed text-xs">
                  No. Workspace data is isolated by authenticated user identity at
                  the API layer. See the{" "}
                  <Link href="/privacy" className="text-[#00C29A] hover:underline">
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link href="/security" className="text-[#00C29A] hover:underline">
                    Security Overview
                  </Link>{" "}
                  for details.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-white">Can I export my work?</h3>
                <p className="text-zinc-400 mt-1 leading-relaxed text-xs">
                  Yes. Completed evaluations can be exported as Markdown or JSON
                  from the Reports workspace.
                </p>
              </div>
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
