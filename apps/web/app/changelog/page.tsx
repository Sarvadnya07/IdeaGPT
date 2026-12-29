import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { IdeaGPTLogo } from "../../components/brand/IdeaGPTLogo";

export const metadata = {
  title: "Changelog — IdeaGPT",
  description:
    "Product updates for IdeaGPT. Entries describe real changes to the platform, not fabricated milestones.",
};

interface ChangelogEntry {
  date: string;
  title: string;
  description: string;
  highlights?: string[];
  type: "platform" | "product" | "experience" | "accessibility";
}

const entries: ChangelogEntry[] = [
  {
    date: "December 2026",
    title: "UI/UX, accessibility & design-system pass",
    description:
      "Standardized modal dialogs, confirmation flows, navigation, and brand tokens across the workspace and public site.",
    highlights: [
      "Replaced native browser confirm() dialogs with accessible Radix ConfirmDialog components.",
      "Added skip-to-content navigation, keyboard arrow support in AI Analysis tabs and Command Palette, and mobile search/page titles.",
      "Stopped auto-firing grounded AI research requests on tab switches so users trigger calls explicitly.",
      "Upgraded About, Pricing, and Landing pages with honest billing notes, golden yellow highlights, and consistent footers.",
    ],
    type: "accessibility",
  },
  {
    date: "December 2026",
    title: "Documentation and public-facing surface cleanup",
    description:
      "Added Pricing, FAQ, API Documentation and Changelog pages. Unified the public page footer and improved navigation consistency across the marketing site and authenticated app.",
    type: "platform",
  },
  {
    date: "December 2026",
    title: "Evidence taxonomy improvements in the UI",
    description:
      "Strengthened the presentation of evidence tags and provenance in grounded research views. Clarified how Fact, Estimate, Inference and Recommendation labels are used in the product interface.",
    type: "experience",
  },
  {
    date: "December 2026",
    title: "Multiple dashboard labs stabilized",
    description:
      "Continued refinement of the Strategy Lab, Investor Lab, Recruiter Lab, GitHub Lab and related decision components. These pages remain AI-generated and deterministic where claimed.",
    type: "product",
  },
  {
    date: "December 2026",
    title: "Open source repository remains MIT",
    description:
      "IdeaGPT continues to be distributed under the MIT License. The codebase stays open for inspection and self-hosting.",
    type: "platform",
  },
];

const typeMeta: Record<
  ChangelogEntry["type"],
  { label: string; badgeClass: string; dotClass: string }
> = {
  accessibility: {
    label: "Accessibility & UX",
    badgeClass:
      "bg-[#00C29A]/10 border-[#00C29A]/30 text-[#00C29A]",
    dotClass: "bg-[#00C29A]",
  },
  platform: {
    label: "Platform",
    badgeClass:
      "bg-blue-500/10 border-blue-500/30 text-blue-300",
    dotClass: "bg-blue-400",
  },
  product: {
    label: "Product",
    badgeClass:
      "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
    dotClass: "bg-emerald-400",
  },
  experience: {
    label: "Experience",
    badgeClass:
      "bg-amber-400/10 border-amber-400/30 text-amber-300",
    dotClass: "bg-amber-400",
  },
};

export default function ChangelogPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />

      <main className="flex-1 page-shell py-12 sm:py-16">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Changelog
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Product <span className="text-[#00C29A]">updates</span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
              This changelog records genuine changes to the IdeaGPT platform. It
              is updated when there is something real to report.
            </p>
          </div>

          <div className="relative space-y-6 pl-6 sm:pl-8 before:absolute before:left-[7px] before:top-3 before:bottom-3 before:w-px before:bg-zinc-800/90">
            {entries.map((entry) => {
              const meta = typeMeta[entry.type];
              return (
                <article
                  key={entry.date + entry.title}
                  className="relative rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 transition-colors hover:border-zinc-700"
                >
                  <span
                    className={`absolute -left-[22px] sm:-left-[30px] top-7 w-2.5 h-2.5 rounded-full ring-4 ring-[#070709] ${meta.dotClass}`}
                    aria-hidden="true"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <time className="text-xs font-mono text-zinc-400">
                      {entry.date}
                    </time>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white">
                    {entry.title}
                  </h2>
                  <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                    {entry.description}
                  </p>
                  {entry.highlights && (
                    <ul className="mt-4 pt-3 border-t border-zinc-800/60 space-y-1.5 text-xs text-zinc-400">
                      {entry.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 w-1 h-1 rounded-full bg-amber-400 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>

          <section className="mt-12 rounded-2xl bg-gradient-to-r from-[#0C0C10] via-[#0E1520] to-[#0A1A1E] border border-zinc-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-lg">
              <h2 className="text-lg font-bold text-white">
                Suggesting changes
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Notice missing functionality, unclear documentation, or a bug?
                Open an issue on GitHub. Product changes are reflected here when
                they are actually shipped.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#00C29A] hover:bg-[#00A58A] px-4 py-2.5 text-xs font-bold text-zinc-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
              >
                Open an Issue
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/docs"
                className="inline-flex items-center gap-2 rounded-xl bg-[#141418] border border-zinc-800 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C29A]"
              >
                Read Documentation
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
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
