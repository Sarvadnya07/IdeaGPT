"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  ArrowRight,
  Maximize2,
  X,
  Film,
  Sparkles,
} from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const HIGHLIGHT_MP4_SRC = "/media/ideagpt-hero-preview.mp4";
const HIGHLIGHT_GIF_SRC = "/media/ideagpt-product-highlight.gif";
const HIGHLIGHT_POSTER_SRC = "/media/ideagpt-hero-poster.webp";
const FULL_DEMO_MP4_SRC = "/media/IdeaGPT_Product_Commercial_Web.mp4";

const WORKFLOW_STEPS = [
  { num: 1, label: "Evaluate" },
  { num: 2, label: "SWOT" },
  { num: 3, label: "Risks & Recs" },
  { num: 4, label: "Architecture" },
  { num: 5, label: "Roadmap" },
];

export function ProductDemonstration() {
  const reducedMotion = useReducedMotion();
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [gifError, setGifError] = useState<boolean>(false);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  const showHighlightVideo = !reducedMotion && !videoError;
  const showHighlightGif = !reducedMotion && videoError && !gifError;
  const previewActive =
    isPlayingPreview && (showHighlightVideo || showHighlightGif);

  useEffect(() => {
    const video = previewVideoRef.current;
    if (!video || !showHighlightVideo) return;
    if (isPlayingPreview && !isModalOpen) {
      video.play().catch(() => {
        // Browser may block autoplay in restricted contexts; user can press Play.
      });
    } else {
      video.pause();
    }
  }, [isPlayingPreview, isModalOpen, showHighlightVideo]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
        triggerBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const handleTogglePreview = () => {
    setIsPlayingPreview((prev) => !prev);
  };

  const handleOpenModal = () => {
    previewVideoRef.current?.pause();
    setIsModalOpen(true);
    setTimeout(() => {
      modalVideoRef.current?.play().catch(() => {
        // User can use native play control if autoplay is blocked.
      });
    }, 50);
  };

  const handleCloseModal = () => {
    modalVideoRef.current?.pause();
    setIsModalOpen(false);
    triggerBtnRef.current?.focus();
  };

  return (
    <section id="in-action" className="relative z-10 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-6 sm:px-12 py-16">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="text-[10px] font-mono font-bold text-[#00C29A] uppercase tracking-widest">
              IdeaGPT in Action
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
              From Raw Idea to a Clear{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#00E5FF] to-[#3B82F6]">
                Execution Strategy.
              </span>
            </h2>
            <p className="mt-4 text-sm text-zinc-400 leading-relaxed max-w-2xl">
              Watch a crystal-clear 15-second captioned tour of IdeaGPT — or open
              the full 36-second developer commercial with sound covering idea
              evaluation, SWOT and risk analysis, recommendations, technical
              architecture, and execution roadmap.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              ref={triggerBtnRef}
              type="button"
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold text-zinc-950 bg-[#00C29A] hover:bg-[#00A58A] shadow-[0_0_24px_rgba(0,194,154,0.35)] rounded-xl transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <Play className="w-3.5 h-3.5 fill-zinc-950" />
              <span>Watch Full Demo</span>
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-zinc-200 bg-[#141418] border border-zinc-800 hover:bg-zinc-800 hover:text-white rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
            </Link>
          </div>
        </div>

        {/* Dark Editorial Product Recording Frame */}
        <div className="relative rounded-2xl bg-[#0B0E15] border border-zinc-800/80 p-3 sm:p-5 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
          {/* Restrained glow */}
          <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-[#00C29A]/15 via-transparent to-[#3B82F6]/15 opacity-60" />

          <div className="relative">
            {/* Browser/Workspace Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5 pb-3 border-b border-zinc-800/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00C29A]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00E5FF]" />
                </div>
                <span className="text-[10px] sm:text-[11px] font-mono text-zinc-400 uppercase tracking-widest truncate">
                  IdeaGPT Workspace — 15s Product Preview
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>Real App Recording</span>
                </span>
              </div>
            </div>

            {/* Responsive 16:9 Media Stage */}
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#070709] border border-zinc-800/80">
              {showHighlightVideo ? (
                <video
                  ref={previewVideoRef}
                  src={HIGHLIGHT_MP4_SRC}
                  poster={HIGHLIGHT_POSTER_SRC}
                  autoPlay={isPlayingPreview}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onError={() => setVideoError(true)}
                  aria-label="13-second highlight of IdeaGPT showing workspace, evaluation results, SWOT analysis, risk matrix, recommendations, Blueprint Studio architecture, and roadmap"
                  className="w-full h-full object-cover object-top"
                >
                  <img
                    src={HIGHLIGHT_GIF_SRC}
                    alt="IdeaGPT product highlight showing evaluation, SWOT, risk matrix, architecture, and roadmap"
                    className="w-full h-full object-cover object-top"
                  />
                </video>
              ) : showHighlightGif && isPlayingPreview ? (
                <img
                  src={HIGHLIGHT_GIF_SRC}
                  alt="IdeaGPT product highlight showing evaluation, SWOT, risk matrix, architecture, and roadmap"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                  decoding="async"
                  onError={() => setGifError(true)}
                />
              ) : (
                <img
                  src={HIGHLIGHT_POSTER_SRC}
                  alt="IdeaGPT evaluation dashboard showing category scores, radar chart, strengths, and weaknesses"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                  decoding="async"
                />
              )}

              {/* Bottom subtle control bar placed outside caption dock via flex footer */}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePreview}
                  disabled={reducedMotion}
                  aria-pressed={previewActive}
                  aria-label={
                    reducedMotion
                      ? "Reduced motion enabled — static poster shown"
                      : previewActive
                        ? "Pause highlight preview"
                        : "Play highlight preview"
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141418] hover:bg-zinc-800 disabled:opacity-75 disabled:cursor-not-allowed border border-zinc-700/80 text-zinc-100 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                >
                  {previewActive ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>Pause Preview</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#00C29A] fill-[#00C29A]" />
                      <span>
                        {reducedMotion ? "Static Preview" : "Play Preview"}
                      </span>
                    </>
                  )}
                </button>

                <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 px-2 py-1 rounded-md bg-[#121216] border border-zinc-800/80">
                  <Film className="w-3 h-3 text-[#00C29A]" aria-hidden="true" />
                  <span>15s Preview · Full 36s Commercial With Sound</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleOpenModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00C29A] hover:bg-[#00A58A] text-zinc-950 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full 36s Commercial</span>
              </button>
            </div>

            {/* Compact Workflow Description Strip */}
            <div className="mt-4 pt-4 border-t border-zinc-800/70 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[10px] sm:text-[11px] font-mono text-zinc-400">
              <span className="text-zinc-500 uppercase tracking-wider mr-1">
                Highlight Flow:
              </span>
              {WORKFLOW_STEPS.map((step, idx) => (
                <React.Fragment key={step.label}>
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#121216] border border-zinc-800/90 text-zinc-200 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00C29A]" />
                    <span className="text-zinc-500">{step.num}.</span>
                    <span>{step.label}</span>
                  </span>
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight
                      className="w-3 h-3 text-zinc-600 hidden sm:inline shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-[11px] font-mono text-zinc-500 text-center">
          Edited from our genuine local IdeaGPT recording (&ldquo;PulseGrid Field Ops&rdquo;).
          Evaluation shown uses IdeaGPT&apos;s deterministic fallback engine, not a live LLM call.
        </p>
      </div>

      {/* Full 53s 1080p MP4 Video Modal (Original Complete Walkthrough) */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="IdeaGPT full product walkthrough video"
          onClick={handleCloseModal}
        >
          <div
            className="relative w-full max-w-6xl rounded-2xl bg-[#0B0E15] border border-zinc-700/80 p-3 sm:p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-3 px-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#00C29A] shrink-0" />
                <span className="text-xs font-mono font-bold text-zinc-200 truncate">
                  IdeaGPT Product Commercial — 36s (1920 × 1080 · 30 FPS · Sound On)
                </span>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close full product demo video"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#141418] hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-zinc-800">
              <video
                ref={modalVideoRef}
                src={FULL_DEMO_MP4_SRC}
                poster={HIGHLIGHT_POSTER_SRC}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-black"
              >
                Your browser does not support HTML5 video playback.
              </video>
            </div>
          </div>
        </div>
      )}

      {/* Background accents */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-[#00C29A]/5 blur-[160px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[600px] h-[600px] rounded-full bg-[#0284C7]/5 blur-[180px] pointer-events-none" />
    </section>
  );
}
