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
    <header className="sticky top-0 z-50 w-full bg-[#080808]/85 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link
          href="/"
          aria-label="IdeaGPT Home"
          className="inline-flex items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78AFF]"
        >
          <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
        </Link>

        {/* Right: GitHub Star, Sign In, Start Free */}
        <nav
          aria-label="Header Actions"
          className="flex items-center gap-2 sm:gap-3 shrink-0"
        >
          <a
            href="https://github.com/Sarvadnya07/IdeaGPT"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Star IdeaGPT on GitHub"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-md border border-white/[0.1] bg-[#141414] hover:border-white/[0.2] hover:bg-[#1A1A1A] text-[12px] sm:text-[13px] font-medium text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78AFF]"
          >
            <GithubIcon className="w-3.5 h-3.5 text-[#A3A3A3]" />
            <span className="hidden sm:inline">GitHub</span>
            <span
              className="hidden sm:inline-block h-3 w-px bg-white/[0.12]"
              aria-hidden="true"
            />
            <Star
              className="w-3.5 h-3.5 text-[#B78AFF]"
              aria-hidden="true"
            />
            <span>Star</span>
          </a>

          <Show when="signed-out">
            <Link
              href="/sign-in"
              className="inline-flex items-center h-8 px-2.5 sm:px-3 rounded-md text-[12px] sm:text-[13px] font-medium text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78AFF]"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-1 h-8 px-3 sm:px-3.5 rounded-md bg-[#B78AFF] hover:bg-[#C8A6FF] text-[#080808] text-[12px] sm:text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <span>Start Free</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </Show>

          <Show when="signed-in">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 h-8 px-3 sm:px-3.5 rounded-md bg-[#B78AFF] hover:bg-[#C8A6FF] text-[#080808] text-[12px] sm:text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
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
