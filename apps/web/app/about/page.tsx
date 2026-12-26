import Link from "next/link";


export const metadata = {
  title: "About — IdeaGPT",
  description:
    "About IdeaGPT: an AI-powered product validation and technical planning platform built for founders, PMs, and engineers.",
};

export default function AboutPage() {
  return (
    <div>
      <div className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">About IdeaGPT</h1>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">Why IdeaGPT Exists</h2>
          <p>
            Moving from a raw concept to a technical roadmap usually requires
            bouncing between scattered notes, spreadsheets, research tabs, and
            unstructured chat prompts. IdeaGPT brings those steps into one
            isolated workspace: idea evaluation, side-by-side comparison,
            evidence-tagged research, architecture blueprints, PRDs, pitch deck
            outlines, and exportable reports.
          </p>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Who It Is For</h2>
        <ul className="list-disc list-inside space-y-1.5 text-zinc-300">
          <li>
            <strong className="text-white">Founders</strong> pressure-testing
            startup ideas before committing months of build time.
          </li>
          <li>
            <strong className="text-white">Product Managers</strong> structuring
            PRDs, trade-offs, assumptions, and phased roadmaps.
          </li>
          <li>
            <strong className="text-white">Engineers &amp; Tech Leads</strong>{" "}
            evaluating stack choices, system architecture, and execution risk.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Open &amp; Transparent</h2>
        <p>
          IdeaGPT is built on Next.js, TypeScript, FastAPI, PostgreSQL, Redis,
          and Clerk, and is open source under the MIT License. Explore the code
          or report issues on{" "}
          <a
            href="https://github.com/Sarvadnya07/IdeaGPT"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00E5FF] hover:underline"
          >
            GitHub
          </a>
          , or read our{" "}
          <Link href="/security" className="text-[#00E5FF] hover:underline">
            Security Overview
          </Link>{" "}
          and{" "}
          <Link href="/docs" className="text-[#00E5FF] hover:underline">
            Documentation
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

// Design note: this page was shipped from a checkpoint speculative branch that used
// an InfoPageLayout wrapper. The wrapper is not part of the current tracked UI
// surface, so this route now renders a minimal about page. Landing-style pages
// that still reference InfoPageLayout (about/privacy/security/terms) are blocked by
// a broken import and are excluded from this recovery pass.
