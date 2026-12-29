import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PublicPageLayout } from "@/components/layout/PublicPageLayout";

export const metadata = {
  title: "API Documentation — IdeaGPT",
  description:
    "Overview of the IdeaGPT API design, authentication model, provider routing and grounded research behavior. For the live backend schema, use the hosted OpenAPI docs when running the backend.",
};

const apiConcepts = [
  {
    title: "Projects",
    desc: "Workspaces that group ideas, evaluations and planning artifacts.",
  },
  {
    title: "Ideas",
    desc: "Startup concept submissions inside a project.",
  },
  {
    title: "Evaluations",
    desc: "AI-generated analysis, scoring and structured summaries.",
  },
  {
    title: "AI tasks",
    desc: "Async job entries for longer-running analyses.",
  },
  {
    title: "AI providers and credentials",
    desc: "Provider status and encrypted BYOK entries.",
  },
  {
    title: "Reports and exports",
    desc: "Markdown and JSON artifacts generated from completed evaluations.",
  },
];

export default function ApiDocsPage() {
  return (
    <PublicPageLayout>
      <div className="space-y-8">
        <div className="mb-4 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-amber-400/25 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            API &amp; Integration
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            API <span className="text-[#00C29A]">Documentation</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            How the IdeaGPT web client communicates with the FastAPI backend:
            authentication, provider routing, research behavior, and core API
            concepts. For exact request/response schemas, open the auto-generated
            OpenAPI docs on a running backend.
          </p>
        </div>

        <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white">
            Base URL and environment
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            The web client resolves the backend base URL from{" "}
            <code className="text-[#00C29A] font-mono">NEXT_PUBLIC_API_URL</code>.
            Without that variable, the client does not silently guess a
            production backend.
          </p>
          <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 font-mono text-xs text-zinc-200 overflow-x-auto">
            NEXT_PUBLIC_API_URL=https://your-backend.example/api/v1
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            When running a backend instance, interactive OpenAPI / Swagger
            documentation is served at{" "}
            <code className="text-amber-300 font-mono">/docs</code> on that
            backend host.
          </p>
        </section>

        <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white">Authentication</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Authenticated API routes use Clerk-signed JWTs. The web client
            attaches the token automatically through an Axios interceptor.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="font-mono font-bold text-[#00C29A]">JWT</div>
              <p className="text-zinc-400">
                Tokens come from Clerk and are refreshed by the client.
              </p>
            </div>
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="font-mono font-bold text-amber-400">401</div>
              <p className="text-zinc-400">
                Indicates an expired or missing session token.
              </p>
            </div>
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="font-mono font-bold text-rose-400">403</div>
              <p className="text-zinc-400">
                Caller lacks access to the requested tenant resource.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white">
            Provider routing and BYOK
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            AI tasks go through a provider-agnostic backend. Bring-your-own-key
            entries are stored encrypted server-side and masked in the UI.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-300">
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                Inference providers
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Groq, OpenAI, Google Gemini, Ollama, and configurable custom
                providers.
              </p>
            </div>
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-wider">
                Research provider
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Tavily is used for web-grounded research where configured.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white">
            Research and evidence taxonomy
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Grounded research responses tag claims as Fact, Estimate, Inference,
            or Recommendation so callers can distinguish verified claims from
            model assumptions.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="font-mono font-bold text-[#00E5FF]">FACT</div>
              <p className="text-zinc-400">Verified or well-grounded claim.</p>
            </div>
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="font-mono font-bold text-amber-300">ESTIMATE</div>
              <p className="text-zinc-400">Calculated or projected value.</p>
            </div>
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="font-mono font-bold text-blue-300">INFERENCE</div>
              <p className="text-zinc-400">Model-derived conclusion.</p>
            </div>
            <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1">
              <div className="font-mono font-bold text-purple-300">
                RECOMMENDATION
              </div>
              <p className="text-zinc-400">Suggested next action.</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-[#0D0D10] border border-zinc-800/80 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white">
            Key API concepts used by the web app
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {apiConcepts.map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 space-y-1"
              >
                <div className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
                  {item.title}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-gradient-to-r from-[#0C0C10] via-[#0E1520] to-[#0A1A1E] border border-zinc-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">Where to go next</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Explore product workflows or clone the self-hosting guide.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 rounded-xl bg-[#00C29A] hover:bg-[#00A58A] px-4 py-2.5 text-xs font-bold text-zinc-950 transition-colors"
            >
              Product Documentation
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#141418] border border-zinc-800 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors"
            >
              Source Repository
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </PublicPageLayout>
  );
}
