import Link from "next/link";
import { PublicPageLayout } from "@/components/layout/PublicPageLayout";

export const metadata = {
  title: "Terms of Service — IdeaGPT",
  description:
    "Terms governing your use of the IdeaGPT product validation and technical planning platform.",
};

export default function TermsPage() {
  return (
    <PublicPageLayout>
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Trust &amp; Legal
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Terms of <span className="text-[#00C29A]">Service</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            Clear terms covering how IdeaGPT works, AI output limitations,
            your content ownership, and acceptable use.
          </p>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">1. Service Scope</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              IdeaGPT provides AI-assisted product validation, technical
              planning, roadmap generation, architecture blueprints, and
              comparison tools. Generated outputs are decision-support
              materials, not legal, financial, investment, or professional
              engineering guarantees.
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">
              2. AI Output Limitations
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              AI models can produce incomplete, outdated, or inaccurate claims.
              Always independently verify market sizing, regulatory obligations,
              competitor details, pricing assumptions, and architecture choices
              before committing capital or launching production systems.
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">
              3. Your Content &amp; Ownership
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              You retain ownership of the ideas, descriptions, and inputs you
              submit to IdeaGPT. You are responsible for ensuring you have the
              right to submit any material you enter and that your use of BYOK
              API keys complies with your chosen provider&apos;s terms.
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">4. Acceptable Use</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Do not use IdeaGPT to abuse downstream inference APIs, bypass rate
              limits, attempt unauthorized access to other users&apos;
              workspaces, or submit unlawful content.
            </p>
          </section>

          <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-2.5">
            <h2 className="text-base font-bold text-white">
              5. Open Source License
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              The IdeaGPT source code is distributed under the MIT License in
              the{" "}
              <a
                href="https://github.com/Sarvadnya07/IdeaGPT"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline"
              >
                official GitHub repository
              </a>
              . See also our{" "}
              <Link href="/privacy" className="text-[#00C29A] hover:underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/security" className="text-[#00C29A] hover:underline">
                Security Overview
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </PublicPageLayout>
  );
}
