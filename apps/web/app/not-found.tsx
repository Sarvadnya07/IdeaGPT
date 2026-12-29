import Link from "next/link";
import { LandingHeader } from "../components/landing/LandingHeader";
import { IdeaGPTLogo } from "../components/brand/IdeaGPTLogo";

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />

      <main className="flex-1 w-full max-w-4xl mx-auto px-6 sm:px-12 py-24 sm:py-32 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest bg-[#111115] border border-zinc-800 text-[#00E5FF] mb-6">
          Page Not Found
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
          404
        </h1>

        <p className="text-base sm:text-lg text-zinc-300 max-w-xl mx-auto mb-8">
          The page you were looking for does not exist or has been moved.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C29A] text-[#070709] font-bold text-sm hover:bg-[#00A58A] transition-colors"
          >
            Go to Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-800 text-zinc-200 font-semibold text-sm hover:bg-zinc-900 transition-colors"
          >
            Open Dashboard
          </Link>
        </div>

        <p className="mt-10 text-xs text-zinc-500">
          IdeaGPT — AI-powered product validation and technical planning.
        </p>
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
