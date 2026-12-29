"use client";

import React, { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled root layout error:", error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#101012] text-[#fafafa] flex items-center justify-center p-6">
        <div
          role="alert"
          className="max-w-md w-full rounded-2xl border border-[#27272a] bg-[#18181b] p-6 text-center space-y-4"
        >
          <h2 className="text-xl font-semibold text-[#fafafa]">Application Error</h2>
          <p className="text-sm text-[#a1a1aa] leading-relaxed">
            A critical rendering error occurred. Please try reloading the page.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 rounded-lg bg-[#00c29a] hover:bg-[#00a58a] text-[#101012] text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00c29a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#18181b]"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
