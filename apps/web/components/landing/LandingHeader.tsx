"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { Show } from "@clerk/nextjs";
import { IdeaGPTLogo } from "../brand/IdeaGPTLogo";

function GithubIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#080b12]/85 backdrop-blur-md border-b border-slate-400/[0.12]">
      <div className="lp-container h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link
          href="/"
          aria-label="IdeaGPT Home"
          className="inline-flex items-center shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff]"
        >
          <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
        </Link>

        {/* Right: GitHub Star, Sign In, Start Free / Dashboard */}
        <nav
          aria-label="Header Actions"
          className="flex items-center gap-2 sm:gap-2.5 shrink-0"
        >
          <a
            href="https://github.com/Sarvadnya07/IdeaGPT"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Star IdeaGPT on GitHub"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-400/[0.16] bg-[#111927]/80 hover:border-slate-300/[0.3] hover:bg-[#172235] text-[13px] font-medium text-[#a3b0c2] hover:text-[#f8fafc] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff]"
          >
            <GithubIcon className="w-3.5 h-3.5 text-current" />
            <span className="hidden sm:inline">GitHub</span>
            <span
              className="hidden sm:inline-block h-3.5 w-px bg-slate-400/[0.18]"
              aria-hidden="true"
            />
            <Star
              className="w-3.5 h-3.5 text-[#00e5ff]"
              aria-hidden="true"
            />
            <span>Star</span>
          </a>

          <Show when="signed-out">
            <Link
              href="/sign-in"
              className="inline-flex items-center h-9 px-3 rounded-lg text-[13px] font-medium text-[#a3b0c2] hover:text-[#f8fafc] hover:bg-slate-400/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff]"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg bg-gradient-to-r from-[#00c29a] to-[#00e5ff] hover:opacity-95 text-[#041016] text-[13px] font-semibold tracking-[-0.01em] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080b12]"
            >
              <span>Start Free</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </Show>

          <Show when="signed-in">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg bg-gradient-to-r from-[#00c29a] to-[#00e5ff] hover:opacity-95 text-[#041016] text-[13px] font-semibold tracking-[-0.01em] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080b12]"
            >
              <span>Dashboard</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </Show>
        </nav>
      </div>
    </header>
  );
}
