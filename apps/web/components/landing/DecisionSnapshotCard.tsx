"use client";

import React, { useState, useRef, useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type VerdictKey = "GO" | "VALIDATE" | "PIVOT";

type VerdictPreset = {
  label: VerdictKey;
  badgeClass: string;
  dotColor: string;
  note: string;
  metrics: { label: string; score: number; bar: string }[];
  activeStage: number;
};

const presets: Record<VerdictKey, VerdictPreset> = {
  GO: {
    label: "GO",
    badgeClass: "bg-[#00C29A]/15 border-[#00C29A]/45 text-[#00C29A]",
    dotColor: "#00C29A",
    note: "Strong urgency and clear self-serve wedge.",
    activeStage: 3,
    metrics: [
      { label: "Problem Urgency", score: 92, bar: "from-[#00C29A] to-[#00E5FF]" },
      { label: "Technical Feasibility", score: 85, bar: "from-[#3B82F6] to-[#00E5FF]" },
      { label: "Distribution Fit", score: 78, bar: "from-[#00C29A]/85 to-[#3B82F6]/85" },
    ],
  },
  VALIDATE: {
    label: "VALIDATE",
    badgeClass: "bg-amber-500/15 border-amber-500/45 text-amber-300",
    dotColor: "#F59E0B",
    note: "Promising wedge — run 10 interviews first.",
    activeStage: 2,
    metrics: [
      { label: "Problem Urgency", score: 74, bar: "from-amber-400 to-[#00E5FF]" },
      { label: "Technical Feasibility", score: 88, bar: "from-[#3B82F6] to-[#00E5FF]" },
      { label: "Distribution Fit", score: 56, bar: "from-amber-500 to-amber-300" },
    ],
  },
  PIVOT: {
    label: "PIVOT",
    badgeClass: "bg-rose-500/15 border-rose-500/45 text-rose-300",
    dotColor: "#F43F5E",
    note: "Crowded category — narrow the ICP wedge.",
    activeStage: 1,
    metrics: [
      { label: "Problem Urgency", score: 52, bar: "from-rose-400 to-amber-400" },
      { label: "Technical Feasibility", score: 69, bar: "from-[#3B82F6] to-amber-400" },
      { label: "Distribution Fit", score: 38, bar: "from-rose-500 to-rose-300" },
    ],
  },
};

const stages = [
  { label: "Idea", color: "text-[#00E5FF] bg-[#00E5FF]/10 border-[#00E5FF]/30" },
  { label: "Evidence", color: "text-blue-300 bg-blue-500/10 border-blue-500/30" },
  { label: "Rubric", color: "text-amber-300 bg-amber-500/10 border-amber-500/30" },
  { label: "Plan", color: "text-[#00C29A] bg-[#00C29A]/10 border-[#00C29A]/30" },
];

export function DecisionSnapshotCard() {
  const reduced = useReducedMotion();
  const [verdict, setVerdict] = useState<VerdictKey>("GO");
  const [inView, setInView] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reduced) {
      setInView(true);
      return;
    }
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  const active = presets[verdict];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 7,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      ref={containerRef}
      className="relative z-10 w-full max-w-[348px] shrink-0 flex items-center justify-center"
      style={{ perspective: 900 }}
    >
      <div
        className="cta-glow-pulse absolute -inset-4 rounded-3xl blur-2xl pointer-events-none transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${active.dotColor}40 0%, rgba(0,229,255,0.12) 50%, transparent 75%)`,
        }}
      />

      <div
        className={reduced || tilt.active ? "relative w-full" : "cta-card-float relative w-full"}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="relative w-full rounded-xl bg-[#0D0D12]/95 border border-zinc-700/70 shadow-[0_20px_50px_rgba(0,0,0,0.65)] p-4 space-y-3 overflow-hidden transition-transform duration-200 ease-out"
          style={{
            transform:
              reduced || !tilt.active
                ? "rotateX(0deg) rotateY(0deg)"
                : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* Cursor sheen */}
          {!reduced && (
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(240px circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.08), transparent 65%)`,
              }}
            />
          )}

          {/* Header */}
          <div className="relative flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-800/80">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0 transition-colors duration-300"
                style={{
                  backgroundColor: active.dotColor,
                  boxShadow: `0 0 10px ${active.dotColor}`,
                }}
              />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-300 truncate">
                Decision Snapshot
              </span>
            </div>
            <span className="shrink-0 text-[9px] font-mono uppercase tracking-wider text-zinc-500">
              Illustrative
            </span>
          </div>

          {/* Interactive verdict switcher */}
          <div className="relative flex items-center gap-1.5" role="tablist" aria-label="Preview decision verdict">
            {(Object.keys(presets) as VerdictKey[]).map((key) => {
              const isSelected = verdict === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setVerdict(key)}
                  className={`flex-1 py-1 px-2 rounded-md border text-[10px] font-mono font-bold uppercase tracking-wider transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] ${
                    isSelected
                      ? presets[key].badgeClass
                      : "bg-[#121218] border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:border-zinc-700"
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>

          {/* Mini workflow strip */}
          <div className="relative flex items-center justify-between gap-1 text-[9.5px] font-mono">
            {stages.map((stage, idx) => {
              const lit = idx <= active.activeStage;
              return (
                <React.Fragment key={stage.label}>
                  <span
                    className={`px-1.5 py-0.5 rounded border transition-all duration-300 ${
                      lit
                        ? stage.color
                        : "bg-zinc-900/60 border-zinc-800 text-zinc-600"
                    }`}
                  >
                    {stage.label}
                  </span>
                  {idx < stages.length - 1 && (
                    <span className="text-zinc-600">&rarr;</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Animated sample rubric bars */}
          <div className="relative space-y-2 pt-0.5">
            {active.metrics.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-zinc-400">{row.label}</span>
                  <span className="font-mono font-semibold text-zinc-200 tabular-nums">
                    {inView ? row.score : 0}/100
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800/90 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${row.bar} transition-all duration-700 ease-out`}
                    style={{ width: inView ? `${row.score}%` : "0%" }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="relative text-[10.5px] text-zinc-400 leading-snug pt-0.5">
            {active.note}
          </p>

          {/* Intelligence taxonomy pills */}
          <div className="relative pt-2.5 border-t border-zinc-800/80 flex items-center justify-between gap-1.5 text-[9px] font-mono font-bold">
            <span className="px-1.5 py-0.5 rounded bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF]">FACT</span>
            <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-amber-300">ESTIMATE</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/25 text-blue-300">INFERENCE</span>
            <span className="px-1.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/25 text-purple-300">REC</span>
          </div>
        </div>
      </div>
    </div>
  );
}
