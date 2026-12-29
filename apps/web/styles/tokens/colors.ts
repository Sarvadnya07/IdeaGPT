/**
 * IdeaGPT shared color tokens.
 *
 * These are the source of truth for the public site and dashboard surfaces.
 * They are deliberately closer to a premium, technical dark product than a
 * neon showcase. Brand accents stay intact.
 */

export const colors = {
  // Core surfaces
  background: {
    default: "#070709",
    elevated: "#0C0C0E",
    overlay: "#111115",
    input: "#0B0B0D",
    code: "#070709",
  },

  // Gray ramp, used sparingly for neutrals
  gray: {
    50: "#fafafa",
    100: "#f4f4f5",
    200: "#e4e4e7",
    300: "#d4d4d8",
    400: "#a1a1aa",
    500: "#71717a",
    600: "#52525b",
    700: "#3f3f46",
    800: "#27272a",
    900: "#18181b",
    950: "#09090b",
  },

  // Brand accents - preserved
  brand: {
    cyan: "#00E5FF",
    teal: "#00C29A",
    blue: "#3B82F6",
    deepBlue: "#0284C7",
    electricIndigo: "#6366F1",
  },

  // Semantic accents
  semantic: {
    success: "#10B981",
    warning: "#F59E0B",
    destructive: "#EF4444",
    info: "#3B82F6",
    neutral: "#6B7280",
  },

  // Borders, used by token consumers
  border: {
    default: "rgba(245,245,245,0.08)",
    emphasis: "rgba(245,245,245,0.14)",
    soft: "rgba(245,245,245,0.05)",
    focus: "#00E5FF",
  },

  // Surface grades used by cards, panels and overlays
  surface: {
    flat: "#070709",
    raised: "#0C0C0E",
    overlay: "#111115",
    card: "#0B0B0D",
    highlight: "#0E1116",
  },
} as const;

export type Colors = typeof colors;
