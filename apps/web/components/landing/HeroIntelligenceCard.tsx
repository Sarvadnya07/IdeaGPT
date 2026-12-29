"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const HERO_PREVIEW_MP4 = "/media/ideagpt-hero-preview.mp4";
const HERO_POSTER_WEBP = "/media/ideagpt-hero-poster.webp";

export function HeroIntelligenceCard() {
  const reducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [inView, setInView] = useState<boolean>(true);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const showVideo = !reducedMotion && !videoError;
  const activePlaying = showVideo && isPlaying && inView;

  // Pause offscreen hero video to save CPU/GPU/battery while reading below the fold.
  useEffect(() => {
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !showVideo) return;
    if (isPlaying && inView) {
      v.play().catch(() => {
        // Browser may restrict autoplay in some environments; user can press Play.
      });
    } else {
      v.pause();
    }
  }, [isPlaying, inView, showVideo]);

  return (
    <div ref={cardRef} className="relative w-full rounded-2xl bg-[#0B0B0D] border border-zinc-800/80 shadow-[0_12px_40px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col group hover:border-zinc-700/80 transition-colors">
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#00C29A]/10 via-[#0284C7]/5 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-gradient-to-tr from-[#3B82F6]/10 to-transparent rounded-full blur-2xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/70 bg-[#121216]/70 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#00C29A]" />
            <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
            <span className="w-2 h-2 rounded-full bg-[#00E5FF]" />
          </div>
          <span className="text-[11px] font-mono font-bold tracking-widest text-zinc-400 uppercase truncate">
            IDEA GPT IN ACTION
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/20 text-[#00E5FF] text-[10px] font-bold tracking-wide shrink-0">
          <span className="inline-flex rounded-full h-1.5 w-1.5 bg-[#00E5FF]" />
          <span>Real Recording</span>
        </div>
      </div>

      {/* Edge-to-edge 16:9 live preview stage (maximized width, zero dead vertical bars) */}
      <div className="relative z-10 p-2 flex flex-col gap-2">
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#070709] border border-zinc-800/90 shadow-inner">
          {showVideo ? (
            <video
              ref={videoRef}
              src={HERO_PREVIEW_MP4}
              poster={HERO_POSTER_WEBP}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoError(true)}
              aria-label="15-second IdeaGPT product preview showing evaluation scores, SWOT matrix, AI recommendations, architecture blueprint, and execution roadmap"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src={HERO_POSTER_WEBP}
              alt="IdeaGPT evaluation dashboard showing score 73, radar chart, category bars, and fallback engine disclosure"
              className="w-full h-full object-cover object-center"
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
          )}
        </div>

        {/* Clean footer controls BELOW video so captions stay 100% unobstructed */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-0.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              disabled={reducedMotion}
              aria-pressed={activePlaying}
              aria-label={
                reducedMotion
                  ? "Reduced motion enabled — static preview shown"
                  : activePlaying
                    ? "Pause hero preview"
                    : "Play hero preview"
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#141418] hover:bg-zinc-800 disabled:opacity-70 disabled:cursor-not-allowed border border-zinc-800 text-zinc-200 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              {activePlaying ? (
                <>
                  <Pause className="w-3 h-3 text-[#00E5FF]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#00C29A] fill-[#00C29A]" />
                  <span>{reducedMotion ? "Static" : "Play"}</span>
                </>
              )}
            </button>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00C29A] hover:bg-[#00A58A] text-zinc-950 text-[11px] font-bold transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
          >
            <span>Open Workspace</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
