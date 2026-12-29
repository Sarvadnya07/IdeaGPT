import React from "react";
import Link from "next/link";
import { IdeaGPTLogo } from "../brand/IdeaGPTLogo";

const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Workspace", href: "/dashboard" },
      { label: "Features", href: "/#capabilities" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Pricing", href: "/pricing" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "API Docs", href: "/api-docs" },
      { label: "FAQ", href: "/faq" },
      { label: "Strategy Lab", href: "/strategy-lab" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "GitHub", href: "https://github.com/Sarvadnya07/IdeaGPT" },
      { label: "Issues & Support", href: "https://github.com/Sarvadnya07/IdeaGPT/issues" },
      { label: "Self-Hosting Guide", href: "https://github.com/Sarvadnya07/IdeaGPT/blob/main/README.md" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Security", href: "/security" },
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <footer className="lp-hairline w-full bg-[#080b12]">
      <div className="lp-container py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
            <p className="max-w-sm text-[13px] leading-relaxed text-[#a3b0c2]">
              AI-powered startup idea evaluation and business planning. Turn raw
              concepts into structured evaluations, roadmaps, and technical
              blueprints in one workspace.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#718096]">
              Open source · BYOK · MIT License
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#718096]">
                  {col.heading}
                </h3>
                <ul className="mt-3.5 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith("http") ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[13px] text-[#a3b0c2] transition-colors hover:text-[#f8fafc]"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-[13px] text-[#a3b0c2] transition-colors hover:text-[#f8fafc]"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-slate-400/10 pt-6 text-xs text-[#718096] sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {new Date().getFullYear()} IdeaGPT. All rights reserved.</span>
          <span>AI-generated outputs should be independently verified.</span>
        </div>
      </div>
    </footer>
  );
}
