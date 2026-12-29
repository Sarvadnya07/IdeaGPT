import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — IdeaGPT",
  description:
    "How IdeaGPT collects, processes, stores, and protects your account and project data.",
};

export default function PrivacyPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Privacy Policy</h1>
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">1. Information We Process</h2>
        <p>
          When you use IdeaGPT, we process account identity claims provided by{" "}
          <strong className="text-white">Clerk</strong> (such as your user ID,
          email address, display name, and avatar), along with workspace content
          you explicitly create: projects, idea statements, evaluations,
          roadmaps, and exported reports.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">
          2. AI Providers &amp; Bring-Your-Own-Key (BYOK)
        </h2>
        <p>
          When you request an AI evaluation, research lookup, or planning
          artifact, the relevant prompt payload is sent to the configured AI
          provider (for example, Groq, OpenAI, Google Gemini, Ollama, or Tavily
          for web-grounded research). Your data handling with those third-party
          providers is governed by their respective API privacy terms.
        </p>
        <p>
          If you configure personal API keys in{" "}
          <Link href="/settings" className="text-[#00E5FF] hover:underline">
            Settings
          </Link>
          , keys are encrypted server-side before storage and are never returned
          in plaintext to the browser.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">3. Data Isolation &amp; Storage</h2>
        <p>
          Project records and evaluations are persisted in PostgreSQL and scoped
          by authenticated user identity at the API layer so users can only
          access their own workspaces.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">4. Your Controls &amp; Deletion</h2>
        <p>
          You can export your completed evaluations as Markdown (<code>.md</code>
          ) or JSON (<code>.json</code>) from the{" "}
          <Link href="/reports" className="text-[#00E5FF] hover:underline">
            Reports
          </Link>{" "}
          workspace, revoke personal BYOK keys in{" "}
          <Link href="/settings" className="text-[#00E5FF] hover:underline">
            Settings
          </Link>
          , and delete projects directly from your{" "}
          <Link href="/dashboard" className="text-[#00E5FF] hover:underline">
            Dashboard
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">5. Contact</h2>
        <p>
          Questions or privacy requests can be submitted via the project&apos;s{" "}
          <a
            href="https://github.com/Sarvadnya07/IdeaGPT/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00E5FF] hover:underline"
          >
            GitHub Issues
          </a>
          .
        </p>
      </section>
    </div>
  );
}

// Design note: this page was shipped from a checkpoint speculative branch that used
// an InfoPageLayout wrapper. The wrapper is not part of the current tracked UI
// surface, so this route now renders a minimal privacy page. Landing-style pages
// that still reference InfoPageLayout (about/privacy/security/terms) are blocked by
// a broken import and are excluded from this recovery pass.
