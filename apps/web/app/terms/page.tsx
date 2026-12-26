import Link from "next/link";

// Design note: this page was shipped from a checkpoint speculative branch that used
// an InfoPageLayout wrapper. The wrapper is not part of the current tracked UI
// surface, so this route now renders a minimal terms page. Landing-style pages that
// still reference InfoPageLayout (about/privacy/security/terms) are blocked by a
// broken import and are excluded from this recovery pass.

export const metadata = {
  title: "Terms of Service — IdeaGPT",
  description:
    "Terms governing your use of the IdeaGPT product validation and technical planning platform.",
};

export default function TermsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Terms of Service</h1>
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">1. Service Scope</h2>
        <p>
          IdeaGPT provides AI-assisted product validation, technical planning,
          roadmap generation, architecture blueprints, and comparison tools.
          Generated outputs are decision-support materials, not legal,
          financial, investment, or professional engineering guarantees.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">2. AI Output Limitations</h2>
        <p>
          AI models can produce incomplete, outdated, or inaccurate claims.
          Always independently verify market sizing, regulatory obligations,
          competitor details, pricing assumptions, and architecture choices
          before committing capital or launching production systems.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">3. Your Content &amp; Ownership</h2>
        <p>
          You retain ownership of the ideas, descriptions, and inputs you submit
          to IdeaGPT. You are responsible for ensuring you have the right to
          submit any material you enter and that your use of BYOK API keys
          complies with your chosen provider&apos;s terms.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">4. Acceptable Use</h2>
        <p>
          Do not use IdeaGPT to abuse downstream inference APIs, bypass rate
          limits, attempt unauthorized access to other users&apos; workspaces, or
          submit unlawful content.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">5. Open Source License</h2>
        <p>
          The IdeaGPT source code is distributed under the MIT License in the{" "}
          <a
            href="https://github.com/Sarvadnya07/IdeaGPT"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00E5FF] hover:underline"
          >
            official GitHub repository
          </a>
          . See also our{" "}
          <Link href="/privacy" className="text-[#00E5FF] hover:underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/security" className="text-[#00E5FF] hover:underline">
            Security Overview
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

