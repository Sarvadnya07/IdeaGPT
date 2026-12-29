"use client";

import { useEffect, useState } from "react";

/**
 * Shared reduced-motion preference.
 *
 * Components that animate should read this hook and degrade gracefully when
 * the user has requested reduced motion.
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);

    const handler = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };

    media.addEventListener("change", handler);
    return () => {
      media.removeEventListener("change", handler);
    };
  }, []);

  return reduced;
}
