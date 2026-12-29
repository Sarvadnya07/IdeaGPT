/**
 * IdeaGPT typography tokens.
 *
 * Primary face: Plus Jakarta Sans.
 * Secondary face: a sober mono for technical metadata.
 */

export const typography = {
  font: {
    sans:
      "var(--font-sans), ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    mono:
      "var(--font-mono), ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
  },

  size: {
    display: "clamp(3rem, 7vw + 1rem, 5rem)",
    hero1: "clamp(2.25rem, 5vw + 1rem, 3.75rem)",
    hero2: "clamp(1.75rem, 3.5vw + 1rem, 2.75rem)",
    h1: "clamp(1.75rem, 2.5vw + 1rem, 2.25rem)",
    h2: "clamp(1.375rem, 1.75vw + 1rem, 1.75rem)",
    h3: "1.25rem",
    body: "1rem",
    bodySmall: "0.875rem",
    label: "0.8125rem",
    micro: "0.75rem",
  },

  weight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },

  lineHeight: {
    tight: 1.1,
    snug: 1.25,
    normal: 1.5,
    relaxed: 1.625,
  },

  tracking: {
    tight: "-0.035em",
    normal: "0em",
    wide: "0.04em",
    widest: "0.1em",
  },

  // Practical scale helpers
  scale: {
    display: "text-[clamp(3rem,7vw+1rem,5rem)] font-black leading-[1.05] tracking-tight text-white",
    hero: "text-[clamp(2.25rem,5vw+1rem,3.75rem)] font-black leading-[1.1] tracking-tight text-white",
    h1: "text-[clamp(1.75rem,2.5vw+1rem,2.25rem)] font-bold leading-[1.2] tracking-tight text-white",
    h2: "text-[clamp(1.375rem,1.75vw+1rem,1.75rem)] font-semibold leading-[1.25] tracking-tight text-white",
    h3: "text-1.25rem font-semibold leading-snug tracking-tight text-white",
    body: "text-1rem leading-relaxed text-zinc-200",
    bodyMuted: "text-1rem leading-relaxed text-zinc-400",
    small: "text-0.875rem leading-relaxed text-zinc-300",
    smallMuted: "text-0.875rem leading-relaxed text-zinc-400",
    label: "text-0.8125rem font-semibold tracking-wide text-zinc-300",
    labelStrong: "text-0.8125rem font-bold tracking-wide text-white",
    micro: "text-0.75rem font-mono text-zinc-400",
    microStrong: "text-0.75rem font-mono font-bold text-zinc-200",
    eyebrow: "text-0.75rem font-mono font-bold uppercase tracking-widest text-zinc-400",
    eyebrowBrand: "text-0.75rem font-mono font-bold uppercase tracking-widest text-[#00E5FF]",
    monoMetadata: "text-0.8125rem font-mono text-zinc-300",
  },
} as const;

export type Typography = typeof typography;
