import React from "react";

const STEPS = [
  {
    step: "01",
    title: "Submit Your Idea",
    desc: "Describe the problem, your target audience, and the concept inside a dedicated project workspace.",
  },
  {
    step: "02",
    title: "AI Evaluation",
    desc: "Run a structured evaluation that scores feasibility, clarity, market potential, and execution complexity.",
  },
  {
    step: "03",
    title: "Market Analysis",
    desc: "Map market segments, competitors, and positioning signals so you can see where the idea fits.",
  },
  {
    step: "04",
    title: "SWOT & Risk Analysis",
    desc: "Surface strengths, weaknesses, opportunities, threats, and execution risks with evidence labels.",
  },
  {
    step: "05",
    title: "Recommendations",
    desc: "Receive prioritized next steps, validation experiments, and decision criteria.",
  },
  {
    step: "06",
    title: "Generate Your Roadmap",
    desc: "Turn the decision into phased milestones, architecture notes, a PRD, or a pitch deck.",
  },
] as const;

export function LandingHowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="lp-section lp-hairline"
    >
      <div className="lp-container">
        <div className="mb-14 max-w-2xl">
          <p className="lp-eyebrow">How it works</p>
          <h2
            id="how-heading"
            className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
          >
            From raw idea to a decision you can defend.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#a3b0c2]">
            Six connected stages. Each one builds on the last, and each keeps its
            outputs in your workspace.
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-[#00c29a]/60 via-[#00e5ff]/35 to-[#3b82f6]/40 md:left-0 md:right-0 md:top-[22px] md:bottom-auto md:h-px md:w-auto md:bg-gradient-to-r"
          />
          <ol className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {STEPS.map((item, index) => (
              <li key={item.step} className="relative pl-12 md:pl-0 md:pt-14">
                <span
                  className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-xl border border-[#00c29a]/30 bg-[#0d121c] font-mono text-[11px] font-bold text-[#00c29a] shadow-[0_0_24px_rgba(0,194,154,0.18)] md:left-1"
                  style={{
                    borderColor:
                      index % 3 === 1 ? "rgba(0,229,255,0.35)" : index % 3 === 2 ? "rgba(59,130,246,0.4)" : undefined,
                    color: index % 3 === 1 ? "#00e5ff" : index % 3 === 2 ? "#60a5fa" : undefined,
                  }}
                >
                  {item.step}
                </span>
                <div className="lp-card lp-card-hover h-full p-5">
                  <h3 className="text-[16px] font-bold tracking-[-0.01em] text-[#f8fafc]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#a3b0c2]">
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
