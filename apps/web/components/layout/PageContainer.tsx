"use client";

import React from "react";
import Link from "next/link";
import { IdeaGPTLogo } from "../brand/IdeaGPTLogo";

interface PageContainerProps {
  children: React.ReactNode;
}

export function PageContainer({ children }: PageContainerProps) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 p-4 sm:p-6 md:p-8 flex flex-col justify-between max-w-7xl w-full mx-auto focus:outline-none"
    >
      <div className="w-full">{children}</div>

      <footer className="mt-16 pt-8 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
          <span className="font-medium text-xs text-muted-foreground tracking-tight">
            &copy; {new Date().getFullYear()} IdeaGPT. All rights reserved.
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6 font-medium">
          <Link href="/about" className="hover:text-foreground transition-colors">
            About
          </Link>
          <Link href="/docs" className="hover:text-foreground transition-colors">
            Docs
          </Link>
          <Link href="/api-docs" className="hover:text-foreground transition-colors">
            API Docs
          </Link>
          <Link href="/security" className="hover:text-foreground transition-colors">
            Security
          </Link>
          <Link href="/privacy" className="hover:text-foreground transition-colors">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">
            Terms
          </Link>
        </div>
      </footer>
    </main>
  );
}
