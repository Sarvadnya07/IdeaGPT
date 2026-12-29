"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, BookOpen, User } from "lucide-react";
import { UserButton, useAuth } from "@clerk/nextjs";
import { CommandPalette } from "../shared/CommandPalette";

interface TopNavProps {
  setMobileMenuOpen: (open: boolean) => void;
}

function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/projects/new")) return "New Project";
  if (pathname.startsWith("/projects/")) {
    if (pathname.endsWith("/idea")) return "Project Idea";
    if (pathname.endsWith("/analysis")) return "Project Analysis";
    if (pathname.endsWith("/roadmap")) return "Project Roadmap";
    if (pathname.endsWith("/reports")) return "Project Reports";
    if (pathname.endsWith("/history")) return "Evaluation History";
    if (pathname.endsWith("/processing")) return "Processing Evaluation";
    if (pathname.endsWith("/settings")) return "Project Settings";
    return "Project Workspace";
  }
  if (pathname.startsWith("/ai-analysis")) return "Idea Analysis";
  if (pathname.startsWith("/compare")) return "Compare Ideas";
  if (pathname.startsWith("/reports")) return "Saved Reports";
  if (pathname.startsWith("/roadmap")) return "Implementation Roadmap";
  if (pathname.startsWith("/tech-stack")) return "Tech Stacks";
  if (pathname.startsWith("/prd-generator")) return "PRD Generator";
  if (pathname.startsWith("/pitch-deck")) return "Pitch Deck Generator";
  if (pathname.startsWith("/architecture")) return "Blueprint Studio";
  if (pathname.startsWith("/analytics")) return "Platform Ops";
  if (pathname.startsWith("/investor")) return "Investor Analysis";
  if (pathname.startsWith("/mentor")) return "AI Mentor";
  if (pathname.startsWith("/recruiter")) return "Recruiter Sim";
  if (pathname.startsWith("/github-lab")) return "GitHub Lab";
  if (pathname.startsWith("/strategy-lab")) return "Strategy Lab";
  if (pathname.startsWith("/settings")) return "Settings";
  if (pathname.startsWith("/dashboard")) return "Dashboard Overview";
  return "Workspace";
}

export function TopNav({ setMobileMenuOpen }: TopNavProps) {
  const pathname = usePathname();
  const { isLoaded, userId } = useAuth();

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-4 sm:px-6 md:px-8 bg-card/85 backdrop-blur-md border-b border-border/70">
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="font-bold text-sm text-foreground tracking-tight shrink-0 truncate">
          {getPageTitle(pathname)}
        </div>

        <div className="relative md:max-w-xs md:w-full ml-auto md:ml-2">
          <CommandPalette />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          href="/docs"
          aria-label="Open documentation"
          title="Documentation"
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BookOpen className="w-4 h-4" />
        </Link>

        <div className="flex items-center gap-2 pl-1">
          {!isLoaded ? (
            <div className="w-8 h-8 rounded-full border border-border bg-secondary animate-pulse" />
          ) : userId ? (
            <UserButton />
          ) : (
            <Link
              href="/sign-in"
              aria-label="Sign in"
              className="w-8 h-8 rounded-full border border-border bg-secondary flex items-center justify-center text-xs font-bold text-foreground/85 hover:bg-secondary/80 transition-colors"
            >
              <User className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
