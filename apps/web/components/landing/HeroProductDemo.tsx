import React from "react";
import { Film, PlayCircle } from "lucide-react";

/**
 * Honest product demonstration container for the hero ("IDEAGPT IN ACTION").
 *
 * The brief requires a genuine recording of the real IdeaGPT workspace.
 * No genuine recording exists in the repository yet, and the task forbids
 * fabricating screens or evaluation results. This component therefore renders
 * an explicit placeholder with the required demonstration workflow checklist.
 *
 * To ship the real GIF/video:
 *   1. Add the recording at `apps/web/public/demo/ideagpt-workspace-demo.mp4`
 *      (and/or `.gif`) captured from a local environment with safe demo data.
 *   2. Set DEMO_MEDIA_SRC below and flip DEMO_MEDIA_AVAILABLE to true.
 */
const DEMO_MEDIA_AVAILABLE = false;
const DEMO_MEDIA_SRC = "/demo/ideagpt-workspace-demo.mp4";
const DEMO_POSTER_SRC = "/demo/ideagpt-workspace-demo-poster.jpg";

const DEMO_STEPS = [
  "Open the IdeaGPT workspace",
  "Select an existing project",
  "View a submitted startup idea",
  "Read the AI evaluation results",
  "Explore SWOT analysis",
  "Explore risk assessment",
  "Review recommendations and roadmap",
] as const;

export function HeroProductDemo() {
  return (
    <div
      className="lp-card relative overflow-hidden"
      aria-label="IdeaGPT in action product demonstration"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-400/10 bg-[#0d121c] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500/40" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500/40" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500/40" />
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#f8fafc]">
            IDEAGPT IN ACTION
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00e5ff]/25 bg-[#00e5ff]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#00e5ff]">
          <span className="lp-pulse-dot h-1.5 w-1.5 rounded-full bg-[#00e5ff]" aria-hidden="true" />
          Workspace demo
        </span>
      </div>

      {DEMO_MEDIA_AVAILABLE ? (
        <div className="relative aspect-[16/11] w-full bg-[#080b12]">
          <video
            className="h-full w-full object-cover"
            src={DEMO_MEDIA_SRC}
            poster={DEMO_POSTER_SRC}
            autoPlay
            loop
            muted
            playsInline
            aria-label="Recording of the IdeaGPT workspace showing evaluation, SWOT, risk and roadmap views"
          />
        </div>
      ) : (
        <div className="relative flex min-h-[300px] flex-col justify-between gap-4 bg-[#0d121c] p-5 sm:min-h-[360px] sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(0,194,154,0.10),transparent_55%),radial-gradient(circle_at_90%_100%,rgba(59,130,246,0.10),transparent_55%)]"
          />
          <div className="relative flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00e5ff]/25 bg-[#00e5ff]/10 text-[#00e5ff]">
              <Film className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#f8fafc]">
                Product demo recording pending
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#a3b0c2]">
                A genuine screen recording of the real IdeaGPT workspace is not
                available in this repository yet. This container is ready for it.
                No screens or results are fabricated here.
              </p>
            </div>
          </div>

          <ul className="relative grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
            {DEMO_STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-center gap-2 text-[11px] text-[#a3b0c2]"
              >
                <span className="font-mono text-[10px] font-bold text-[#00c29a]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>

          <div className="relative flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-400/20 bg-[#111927]/70 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#718096]">
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Placeholder · awaiting screen capture
            </span>
            <span className="font-mono text-[10px] text-[#718096]">
              /public/demo/ideagpt-workspace-demo.mp4
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
