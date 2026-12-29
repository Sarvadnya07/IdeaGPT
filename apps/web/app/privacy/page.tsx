import Link from "next/link";
import { PublicPageLayout } from "@/components/layout/PublicPageLayout";

export const metadata = {
  title: "Privacy Policy — IdeaGPT",
  description:
    "How IdeaGPT collects, processes, stores, and protects your account and project data.",
};

export default function PrivacyPage() {
  return (
    <PublicPageLayout>
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Trust &amp; Legal
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Privacy <span className="text-[#00C29A]">Policy</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            How IdeaGPT collects, processes, isolates, and gives you control
            over your account and workspace data.
          </p>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">
              1. Information We Process
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              When you use IdeaGPT, we process account identity claims provided
              by <strong className="text-white">Clerk</strong> (such as your
              user ID, email address, display name, and avatar), along with
              workspace content you explicitly create: projects, idea
              statements, evaluations, roadmaps, and exported reports.
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-3">
            <h2 className="text-base font-bold text-white">
              2. AI Providers &amp; Bring-Your-Own-Key (BYOK)
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              When you request an AI evaluation, research lookup, or planning
              artifact, the relevant prompt payload is sent to the configured AI
              provider (for example, Groq, OpenAI, Google Gemini, Ollama, or
              Tavily for web-grounded research). Your data handling with those
              third-party providers is governed by their respective API privacy
              terms.
            </p>
            <p className="text-sm text-zinc-300 leading-relaxed">
              If you configure personal API keys in{" "}
              <Link href="/settings" className="text-[#00C29A] hover:underline">
                Settings
              </Link>
              , keys are encrypted server-side before storage and are never
              returned in plaintext to the browser.
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">
              3. Data Isolation &amp; Storage
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Project records and evaluations are persisted in PostgreSQL and
              scoped by authenticated user identity at the API layer so users
              can only access their own workspaces.
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">
              4. Your Controls &amp; Deletion
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              You can export your completed evaluations as Markdown (
              <code className="font-mono text-amber-300">.md</code>) or JSON (
              <code className="font-mono text-amber-300">.json</code>) from the{" "}
              <Link href="/reports" className="text-[#00C29A] hover:underline">
                Reports
              </Link>{" "}
              workspace, revoke personal BYOK keys in{" "}
              <Link href="/settings" className="text-[#00C29A] hover:underline">
                Settings
              </Link>
              , and delete projects directly from your{" "}
              <Link href="/dashboard" className="text-[#00C29A] hover:underline">
                Dashboard
              </Link>
              .
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">5. Contact</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Questions or privacy requests can be submitted via the
              project&apos;s{" "}
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline"
              >
                GitHub Issues
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </PublicPageLayout>
  );
}
