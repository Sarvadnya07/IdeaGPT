import React from "react";
import { CheckSquare, Database, GitMerge, Lock } from "lucide-react";

const WHY_CARDS = [
  {
    icon: CheckSquare,
    title: "Evidence-Labeled",
    desc: "Every claim is tagged as Fact, Estimate, Inference, or Recommendation.",
  },
  {
    icon: Database,
    title: "Workspace-Persistent",
    desc: "Iterate on assumptions and track viability score deltas over time.",
  },
  {
    icon: GitMerge,
    title: "Architecture + Roadmap",
    desc: "Move directly from validation to system diagrams and phased execution plans.",
  },
  {
    icon: Lock,
    title: "BYOK & Open-Source",
    desc: "Run with your own Groq, OpenAI, Gemini, Tavily, or local Ollama keys.",
  },
] as const;

const AUDIENCES = [
  {
    eyebrow: "FOUNDERS",
    title: "Stress-test before writing code",
    desc: "Validate market pull, risks, and unit economics assumptions early.",
  },
  {
    eyebrow: "BUILDERS & DEVS",
    title: "Ship with clear architecture",
    desc: "Generate stack diagrams, schemas, and scoped PRDs in one workspace.",
  },
  {
    eyebrow: "PRODUCT MANAGERS",
    title: "Align stakeholders fast",
    desc: "Turn raw pitches into structured SWOTs, trade-offs, and roadmaps.",
  },
  {
    eyebrow: "INDIE HACKERS",
    title: "Compare micro-SaaS concepts",
    desc: "Evaluate multiple ideas side-by-side with deterministic scoring.",
  },
] as const;

export function LandingUseCases() {
  return (
    <section
      aria-labelledby="why-heading"
      className="lp-section lp-hairline"
    >
      <div className="lp-container space-y-20">
        {/* Split editorial block: Why IdeaGPT */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="lp-eyebrow">Why IdeaGPT</p>
            <h2
              id="why-heading"
              className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
            >
              Built for decisions, not generic chat threads.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#a3b0c2]">
              Generic chatbots give flattering, unstructured paragraphs. IdeaGPT
              enforces evidence labels, persistent workspaces, and executable
              outputs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {WHY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="lp-card lp-card-hover p-6"
                >
                  <Icon
                    className="h-4 w-4 text-[#00c29a]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-base font-bold text-[#f8fafc]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Who builds with IdeaGPT */}
        <div>
          <h3 className="mb-6 text-xl font-bold tracking-[-0.02em] text-[#f8fafc]">
            Who builds with IdeaGPT
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((item) => (
              <div
                key={item.eyebrow}
                className="lp-card lp-card-hover p-5"
              >
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#00e5ff]">
                  {item.eyebrow}
                </p>
                <h4 className="mt-2.5 text-[15px] font-bold text-[#f8fafc]">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#a3b0c2]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
