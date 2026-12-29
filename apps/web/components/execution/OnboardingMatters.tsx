"use client";

export default function OnboardingMatters() {
  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Onboarding Matters
        </h1>
        <p className="mt-3 text-zinc-400 text-base leading-relaxed">
          Great onboarding reduces time to value and makes the first experience memorable. It helps
          users understand benefits quickly and act without friction.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {[
          {
            icon: "✨",
            title: "Reduce Friction",
            description: "Remove unnecessary steps and keep the flow simple from the first screen.",
          },
          {
            icon: "🎯",
            title: "Show Value Early",
            description: "Surface the most useful outcome quickly so users feel progress immediately.",
          },
          {
            icon: "🧠",
            title: "Guide Without Overwhelm",
            description: "Use progressive disclosure so each step feels manageable and purposeful.",
          },
          {
            icon: "🔁",
            title: "Reinforce Habits",
            description: "Help users return by reminding them what they can achieve next.",
          },
        ].map((item) => (
          <div key={item.title} className="p-5 rounded-xl border border-zinc-800/80 bg-zinc-900/60">
            <div className="text-2xl mb-3">{item.icon}</div>
            <h3 className="text-base font-semibold text-zinc-100">{item.title}</h3>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
