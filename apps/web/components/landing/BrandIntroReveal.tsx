"use client";

import React, { useEffect, useRef, useState } from "react";
import { IdeaGPTLogo } from "../brand/IdeaGPTLogo";

export const INTRO_STORAGE_KEY = "ideagpt_intro_seen_v1";
export const INTRO_DURATION_MS = 1050;
export const INTRO_FAILSAFE_MS = 1250;

let hasPlayedInMemory = false;

/** Reset helper for unit tests only. */
export function _resetIntroMemoryFlagForTests() {
  hasPlayedInMemory = false;
}

function readSessionSeen(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch {
    return hasPlayedInMemory;
  }
}

function markSessionSeen() {
  hasPlayedInMemory = true;
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // Fallback to in-memory flag when sessionStorage is unavailable.
  }
}

/**
 * Subtle, GPU-composited brand reveal for the IdeaGPT landing page.
 *
 * Design guarantees:
 * - Renders nothing during SSR so landing-page HTML is immediately available
 *   to search engines, screen readers, and no-JS browsers (zero stuck risk).
 * - Runs at most once per browser session (with in-memory fallback).
 * - Respects `prefers-reduced-motion: reduce` by skipping immediately.
 * - Non-blocking: `pointer-events-none` and `aria-hidden="true"`.
 * - Guaranteed teardown via failsafe timeout even if CSS animation interrupts.
 */
export function BrandIntroReveal() {
  const [visible, setVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || readSessionSeen()) {
      markSessionSeen();
      return;
    }

    markSessionSeen();
    setVisible(true);

    const failsafeTimer = window.setTimeout(() => {
      setVisible(false);
    }, INTRO_FAILSAFE_MS);

    return () => {
      window.clearTimeout(failsafeTimer);
    };
  }, []);

  useEffect(() => {
    const el = overlayRef.current;
    if (!visible || !el) return;

    const handleAnimationEnd = (e: Event) => {
      if (e.target === el) {
        setVisible(false);
      }
    };

    el.addEventListener("animationend", handleAnimationEnd);
    return () => {
      el.removeEventListener("animationend", handleAnimationEnd);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      data-testid="brand-intro-reveal"
      aria-hidden="true"
      role="presentation"
      className="brand-intro-overlay fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0E15] pointer-events-none select-none overflow-hidden"
    >
      {/* Restrained ambient teal/cyan/blue radial glow */}
      <div
        className="brand-intro-glow absolute w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(0,194,154,0.18) 0%, rgba(0,229,255,0.08) 38%, rgba(59,130,246,0.04) 60%, transparent 72%)",
        }}
      />

      {/* Genuine IdeaGPT logo + subtle diagonal light sweep */}
      <div className="brand-intro-stage relative inline-flex items-center justify-center px-6 py-4 overflow-hidden rounded-2xl">
        <IdeaGPTLogo variant="compact" size="xl" showSubtitle={false} />
        <span className="brand-intro-sweep absolute inset-0 pointer-events-none" />
      </div>
    </div>
  );
}
