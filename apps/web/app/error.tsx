"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, ArrowLeft } from "lucide-react";
import { IdeaGPTLogo } from "@/components/brand/IdeaGPTLogo";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[70vh] bg-[#070709] text-zinc-100 flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="max-w-md w-full space-y-6 rounded-2xl border border-zinc-800/80 bg-[#0D0D10] p-8 shadow-xl">
        <div className="flex justify-center">
          <IdeaGPTLogo size="sm" variant="compact" showSubtitle={false} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">
            Something went wrong
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            An unexpected error interrupted this view. You can retry the action
            or return to the home page.
          </p>
          {error.digest && (
            <p className="text-[11px] font-mono text-zinc-400 pt-1">
              Reference ID: {error.digest}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#00E5FF] hover:bg-[#00D0E8] text-zinc-950 rounded-xl text-xs font-bold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141418] border border-zinc-800 hover:bg-zinc-800 text-zinc-200 rounded-xl text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
