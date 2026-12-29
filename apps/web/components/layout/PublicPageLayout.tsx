import React from "react";
import Link from "next/link";
import { LandingHeader } from "../landing/LandingHeader";
import { IdeaGPTLogo } from "../brand/IdeaGPTLogo";

interface PublicPageLayoutProps {
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function PublicFooter() {
  return (
    <footer className="w-full bg-[#060608] border-t border-zinc-800/80 py-10 text-xs text-zinc-400">
      <div className="page-shell grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8 md:gap-12">
        <div className="space-y-3 text-left">
          <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
          <p className="text-zinc-400 text-xs leading-relaxed max-w-md">
            &copy; {new Date().getFullYear()} IdeaGPT. AI-powered product
            validation and technical planning.
          </p>
          <p className="text-[11px] font-mono text-zinc-500">
            Open source · BYOK · MIT License
          </p>
          <p className="text-[11px] text-zinc-500">
            AI-generated outputs should be independently verified.
          </p>
          <div className="flex items-center gap-4 pt-2 text-zinc-400">
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-400 transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://github.com/Sarvadnya07/IdeaGPT/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-400 transition-colors"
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
            <Link href="/faq" className="hover:text-white transition-colors">
              FAQ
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
  );
}

export function PublicPageLayout({
  children,
  maxWidthClass = "max-w-4xl",
}: PublicPageLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-[#070709] text-zinc-100 font-sans selection:bg-[#00C29A]/30">
      <LandingHeader />
      <main id="main-content" className="flex-1 page-shell py-12 sm:py-16">
        <div className={`mx-auto ${maxWidthClass}`}>{children}</div>
      </main>
      <PublicFooter />
    </div>
  );
}
