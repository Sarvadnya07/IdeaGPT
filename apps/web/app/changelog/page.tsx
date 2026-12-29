import Link from "next/link";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { IdeaGPTLogo } from "../../components/brand/IdeaGPTLogo";

export const metadata = {
  title: "Changelog — IdeaGPT",
  description:
    "Product updates for IdeaGPT. Entries describe real changes to the platform, not fabricated milestones.",
};

const entries = [
  {
    date: "December 2026",
    title: "Documentation and public-facing surface cleanup",
    description: (
      <>
        Added Pricing, FAQ, API Documentation and Changelog pages. Unified the
        public page footer and improved navigation consistency across the
        marketing site and authenticated app.
      </>
    ),
    type: "platform",
  },
  {
    date: "December 2026",
    title: "Evidence taxonomy improvements in the UI",
    description: (
      <>
        Strengthened the presentation of evidence tags and provenance in
        grounded research views. Clarified how Fact, Estimate, Inference and
        Recommendation labels are used in the product interface.
      </>
    ),
    type: "experience",
  },
  {
    date: "December 2026",
    title: "Multiple dashboard labs stabilized",
    description: (
      <>
        Continued refinement of the Strategy Lab, Investor Lab, Recruiter Lab,
        GitHub Lab and related decision components. These pages remain
        AI-generated and deterministic where claimed.
      </>
    ),
    type: "product",
  },
  {
    date: "December 2026",
    title: "Open source repository remains MIT",
    description: (
      <>
        IdeaGPT continues to be distributed under the MIT License. The codebase
        stays open for inspection and self-hosting.
      </>
    ),
    type: "platform",
  },
];

const typeLabels: Record<string, { label: string; color: string }> = {
  platform: { label: "Platform", color: "text-[#00E5FF]" },
  product: { label: "Product", color: "text-[#00C29A]" },
  experience: { label: "Experience", color: "text-amber-300" },
};

export default function ChangelogPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-12 py-12 sm:py-16">
        <div className="mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-zinc-800 text-[#00E5FF]">
            Changelog
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Product updates
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            This changelog records genuine changes to the IdeaGPT platform. It is
            updated when there is something real to report.
          </p>
        </div>

        <div className="space-y-6">
          {entries.map((entry) => {
            const typeMeta = typeLabels[entry.type] || typeLabels.platform;
            return (
              <div
                key={entry.date + entry.title}
                className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6"
              >
                <div className="flex items-center justify-between mb-3">
                  <time className="text-xs font-mono text-zinc-400">
                    {entry.date}
                  </time>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${typeMeta.color}`}>
                    {typeMeta.label}
                  </span>
                </div>
                <h2 className="text-base font-bold text-white">{entry.title}</h2>
                <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                  {entry.description}
                </p>
              </div>
            );
          })}
        </div>

        <section className="mt-10 rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6">
          <h2 className="text-lg font-bold text-white mb-3">
            Suggesting changes
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            If you notice missing functionality, unclear documentation or a bug,
            open an issue on GitHub. Product changes are reflected here when they
            are actually shipped.
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#111115] border border-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-zinc-700 transition-colors"
            >
              Open an Issue
            </a>
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 rounded-lg bg-[#111115] border border-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-zinc-700 transition-colors"
            >
              Read Documentation
            </Link>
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
