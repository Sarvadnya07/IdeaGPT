import Link from "next/link";
import { Shield, Lock, KeyRound, Server, AlertTriangle, ExternalLink } from "lucide-react";
import { PublicPageLayout } from "@/components/layout/PublicPageLayout";

export const metadata = {
  title: "Security — IdeaGPT",
  description:
    "Architecture-level security controls, authentication, data isolation, and responsible disclosure for IdeaGPT.",
};

const controls = [
  {
    icon: Lock,
    title: "Authentication via Clerk",
    desc: "User identity and session tokens are managed externally by Clerk using signed JWTs. IdeaGPT does not store raw passwords in its database.",
  },
  {
    icon: Server,
    title: "Multi-Tenant Data Isolation",
    desc: "Authenticated API routes scope database queries to the verified user identity so projects, ideas, and evaluations remain isolated per account.",
  },
  {
    icon: KeyRound,
    title: "Encrypted BYOK Key Storage",
    desc: "Personal API keys added in Settings are encrypted server-side at rest and only masked key hints are displayed in the UI.",
  },
  {
    icon: Shield,
    title: "HTTP Security Headers & Rate Limiting",
    desc: "The web app enforces CSP, HSTS, X-Frame-Options: DENY, nosniff, and strict referrer policies. The FastAPI backend applies rate limiting to protect inference routes.",
  },
];

export default function SecurityPage() {
  return (
    <PublicPageLayout>
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Trust &amp; Security
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Security <span className="text-[#00C29A]">Overview</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            Architecture-level security controls, tenant isolation, encrypted
            BYOK key handling, and responsible disclosure for IdeaGPT.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {controls.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 space-y-3"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center text-amber-400">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-bold text-white">{item.title}</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <section className="rounded-2xl bg-amber-500/5 border border-amber-500/25 p-6 flex items-start gap-3">
          <AlertTriangle
            className="w-5 h-5 text-amber-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1.5 text-xs">
            <h2 className="font-bold text-amber-300 text-sm">
              Scope &amp; Transparency
            </h2>
            <p className="text-zinc-300 leading-relaxed">
              IdeaGPT is an actively developed engineering platform. It does not
              currently claim SOC 2, ISO 27001, HIPAA, or PCI-DSS certification.
              Do not submit regulated personal health data, payment card
              numbers, or classified trade secrets into AI prompts.
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8 space-y-3">
          <h2 className="text-lg font-bold text-white">
            Responsible Disclosure
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            If you discover a security vulnerability, please review{" "}
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT/blob/main/SECURITY.md"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-amber-400 hover:underline font-medium"
            >
              SECURITY.md
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>{" "}
            in the repository or open a private security advisory on GitHub.
          </p>
          <p className="text-xs text-zinc-400 pt-1">
            See also:{" "}
            <Link href="/privacy" className="text-[#00C29A] hover:underline">
              Privacy Policy
            </Link>{" "}
            ·{" "}
            <Link href="/terms" className="text-[#00C29A] hover:underline">
              Terms of Service
            </Link>
          </p>
        </section>
      </div>
    </PublicPageLayout>
  );
}
