import Link from "next/link";
import { Shield, Lock, KeyRound, Server, AlertTriangle } from "lucide-react";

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
    <div className="space-y-4">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Security Overview</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {controls.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-xl bg-[#0D0D10] border border-zinc-800/80 p-5 space-y-2.5"
            >
              <div className="w-9 h-9 rounded-lg bg-[#00C29A]/10 border border-[#00C29A]/25 flex items-center justify-center text-[#00E5FF]">
                <Icon className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-white">{item.title}</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs">
          <h3 className="font-bold text-amber-300">Scope &amp; Transparency</h3>
          <p className="text-zinc-300 leading-relaxed">
            IdeaGPT is an actively developed engineering platform. It does not
            currently claim SOC 2, ISO 27001, HIPAA, or PCI-DSS certification.
            Do not submit regulated personal health data, payment card numbers,
            or classified trade secrets into AI prompts.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">Responsible Disclosure</h2>
        <p>
          If you discover a security vulnerability, please review{" "}
          <a
            href="https://github.com/Sarvadnya07/IdeaGPT/blob/main/SECURITY.md"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00E5FF] hover:underline"
          >
            SECURITY.md
          </a>{" "}
          in the repository or open a private security advisory on GitHub.
        </p>
        <p className="text-xs text-zinc-400">
          See also:{" "}
          <Link href="/privacy" className="text-[#00E5FF] hover:underline">
            Privacy Policy
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="text-[#00E5FF] hover:underline">
            Terms of Service
          </Link>
        </p>
      </section>
    </div>
  );
}

// Design note: this page was shipped from a checkpoint speculative branch that used
// an InfoPageLayout wrapper. The wrapper is not part of the current tracked UI
// surface, so this route now renders a minimal security page. Landing-style pages
// that still reference InfoPageLayout (about/privacy/security/terms) are blocked by
// a broken import and are excluded from this recovery pass.

