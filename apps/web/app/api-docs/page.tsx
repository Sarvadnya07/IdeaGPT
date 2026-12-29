import Link from "next/link";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { IdeaGPTLogo } from "../../components/brand/IdeaGPTLogo";

export const metadata = {
  title: "API Documentation — IdeaGPT",
  description:
    "Overview of the IdeaGPT API design, authentication model, provider routing and grounded research behavior. For the live backend schema, use the hosted OpenAPI docs when running the backend.",
};

export default function ApiDocsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-12 py-12 sm:py-16">
        <div className="mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-zinc-800 text-[#00E5FF]">
            API &amp; Integration
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            API Documentation
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            This page describes how the IdeaGPT web client talks to the backend.
            It covers authentication, provider routing, research behavior and the
            shape of important API concepts. For the detailed request and response
            schema, use the auto-generated OpenAPI docs when the backend is running.
          </p>
        </div>

        <section className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold text-white mb-3">
            Base URL and environment
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">
            The web client resolves the backend base URL from{" "}
            <code className="text-[#00E5FF]">NEXT_PUBLIC_API_URL</code>. Without
            that variable, the client does not silently guess a production backend.
          </p>
          <div className="rounded-xl bg-[#070709] border border-zinc-800/80 p-4 font-mono text-xs text-zinc-300 overflow-x-auto">
            NEXT_PUBLIC_API_URL=https://your-backend.example/api/v1
          </div>
          <p className="text-xs text-zinc-400 mt-4 leading-relaxed">
            When running a backend instance, interactive OpenAPI / Swagger
            documentation is served at{" "}
            <code className="text-[#00E5FF]">/docs</code> on that backend host
            (for example, your configured{" "}
            <code className="text-zinc-300">NEXT_PUBLIC_API_URL</code> origin).
          </p>
        </section>

        <section className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold text-white mb-3">
            Authentication
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">
            Authenticated API routes use Clerk-signed JWTs. The web client
            attaches the token automatically through an Axios interceptor. Public
            or unevaluated pages do not require backend authentication beyond the
            web app's access rules.
          </p>
          <ul className="space-y-2 text-sm text-zinc-300">
            <li className="flex gap-2">
              <span className="text-zinc-500 shrink-0">•</span>
              <span>
                Tokens come from Clerk and are refreshed by the client.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-zinc-500 shrink-0">•</span>
              <span>
                401 responses mean the session has expired.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-zinc-500 shrink-0">•</span>
              <span>
                403 responses mean the caller does not have access to the
                requested resource.
              </span>
            </li>
          </ul>
        </section>

        <section className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold text-white mb-3">
            Provider routing and BYOK
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">
            AI tasks go through a provider-agnostic backend. You can use the
            platform-provided route or add your own encrypted API keys in
            Settings. Bring-your-own-key entries are stored encrypted server-side
            and masked in the UI.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-300 mt-2">
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Inference providers
              </div>
              <div>Groq, OpenAI, Google Gemini, Ollama, and configurable
              custom providers.</div>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Research provider
              </div>
              <div>Tavily is used for web-grounded research where configured.</div>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold text-white mb-3">
            Research and evidence taxonomy
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">
            Grounded research responses include an evidence taxonomy. IdeaGPT does
            not present all claims as equally certain. Claims are tagged as Fact,
            Estimate, Inference or Recommendation where the backend provides that
            classification.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="flex items-center gap-2 text-[#00E5FF] font-bold mb-1">
                Fact
                <span className="w-1.5 h-1.5 rounded-full bg-[#00C29A]" />
              </div>
              <p className="text-zinc-400">Verified or well-grounded claim.</p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="flex items-center gap-2 text-amber-300 font-bold mb-1">
                Estimate
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              </div>
              <p className="text-zinc-400">Calculated or projected value.</p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="flex items-center gap-2 text-blue-300 font-bold mb-1">
                Inference
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              </div>
              <p className="text-zinc-400">Model-derived conclusion.</p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="flex items-center gap-2 text-purple-300 font-bold mb-1">
                Recommendation
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              </div>
              <p className="text-zinc-400">Suggested next action.</p>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold text-white mb-3">
            Key API concepts used by the web app
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4">
            The web app uses a small set of API surface areas. These describe the
            product shape, not a hand-rolled public REST contract.
          </p>
          <div className="space-y-3 text-sm">
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Projects
              </div>
              <p className="text-zinc-300">
                Workspaces that group ideas, evaluations and planning artifacts.
              </p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Ideas
              </div>
              <p className="text-zinc-300">
                Startup concept submissions inside a project.
              </p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Evaluations
              </div>
              <p className="text-zinc-300">
                AI-generated analysis, scoring and structured summaries.
              </p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                AI tasks
              </div>
              <p className="text-zinc-300">
                Async job entries for longer-running analyses.
              </p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                AI providers and credentials
              </div>
              <p className="text-zinc-300">
                Provider status and encrypted BYOK entries.
              </p>
            </div>
            <div className="rounded-lg bg-[#070709] border border-zinc-800/80 p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Reports and exports
              </div>
              <p className="text-zinc-300">
                Markdown and JSON artifacts generated from completed evaluations.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-[#0B0B0D] border border-zinc-800/80 p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold text-white mb-3">
            Where to go next
          </h2>
          <div className="space-y-3 text-sm text-zinc-300">
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 rounded-lg bg-[#111115] border border-zinc-800 px-4 py-3 hover:border-zinc-700 transition-colors"
            >
              <span className="font-semibold text-white">Product Documentation</span>
            </Link>
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#111115] border border-zinc-800 px-4 py-3 hover:border-zinc-700 transition-colors"
            >
              <span className="font-semibold text-white">Source Repository and Setup Guide</span>
            </a>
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
