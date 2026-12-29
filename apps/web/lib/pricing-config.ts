// Configuration-driven pricing and entitlement module.
// Reads from a sync dedicated config object so pricing tiers,
// multipliers, and entitlements can be extended without touching
// page or layout code.
// No payment provider integration is included.
// Bundle add-ons are configurable; the platform does not yet accept payments.
// Keep in sync with UI badges, tier badges, and pricing page content.

export type PricingAddOn = "analytics" | "compliance" | "premium_support";

export const addOnName = {
  analytics: "Advanced Analytics",
  compliance: "Compliance & Security",
  premium_support: "Priority Support",
} as const;

export const addOnPricing = {
  analytics: 35,
  compliance: 25,
  premium_support: 50,
} as const;

export const baseRecurringMonthly = {
  Starter: 0,
  Pro: 49,
  Business: 299,
} as const;

export const addOns = {
  Starter: [] as PricingAddOn[],
  Pro: ["analytics"] as PricingAddOn[],
  Business: ["analytics", "compliance", "premium_support"] as PricingAddOn[],
} as const;

export const tierCaps = {
  Starter: { maxProjects: 3, maxAgentsPerProject: 1, maxConcurrentWorkers: 1 },
  Pro: { maxProjects: 15, maxAgentsPerProject: 3, maxConcurrentWorkers: 2 },
  Business: { maxProjects: Infinity, maxAgentsPerProject: Infinity, maxConcurrentWorkers: 8 },
} as const;

export const multiplierSettings = {
  Starter: { active: false, freemium: true },
  Pro: { active: false, freemium: false },
  Business: { active: false, freemium: false },
} as const;

export const pricingTierConfiguration = {
  Starter: {
    name: "Starter",
    price: baseRecurringMonthly.Starter,
    color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    tagline: "Up to 3 evaluations per month, bring your own AI keys.",
    features: [
      "Basic idea evaluation, 3 evaluations / month (free tier)",
      "Bring your own AI provider keys (BYOK) — no platform credits",
      "3 active projects, 1 simultaneous worker",
      "Deterministic scoring, 5 reasoning tools",
      "Basic side-by-side idea comparison",
      "Markdown + JSON dashboard export",
      "Community Slack & GitHub Issues support",
    ],
    includedAddOns: [] as PricingAddOn[],
  },
  Pro: {
    name: "Pro",
    price: baseRecurringMonthly.Pro,
    color: "bg-[#0284C7] text-white border-[#0284C7]",
    tagline: "Unmetered evaluations, 2 parallel workers, 15 projects.",
    features: [
      "Unlimited idea evaluations, no monthly caps",
      "Bring your own AI keys — still no platform credits (BYOK)",
      "Advanced analytics add-on included",
      "15 active projects, 2 simultaneous workers",
      "Enhanced 5-tool research, Tavily search, all reasoning tools",
      "Extended side-by-side comparison with export support",
      "Priority bug reports, GitHub Issues & Slack",
    ],
    includedAddOns: addOns.Pro,
    checkpoint: true,
  },
  Business: {
    name: "Business",
    price: baseRecurringMonthly.Business,
    color: "bg-[#00E5FF] text-black border-[#00E5FF]",
    tagline: "Enterprise governance, unlimited projects, 8 parallel workers.",
    features: [
      "Unlimited idea evaluations, no monthly caps",
      "Bring your own AI keys + optional platform credits (BYOK)",
      "Advanced analytics, compliance & security add-on included",
      "Priority support add-on included",
      "Unlimited projects, 8 parallel workers",
      "Full reasoning suite + AI Mentor formal interviews",
      "Extended comparison matrix with full project archiving",
      "Custom PRDs, Pitch Decks, Architecture, and Roadmaps",
      "Custom integrations, on-premises self-hosting (Docker)",
      "Official Slack & email support, SLA bundled with governance",
    ],
    includedAddOns: addOns.Business,
    checkpoint: true,
  },
} as const satisfies Record<string, { name: string; price: number; color: string; tagline: string; features: string[]; includedAddOns: PricingAddOn[]; [k: string]: unknown }>;

export type PlanDefinition = typeof pricingTierConfiguration[keyof typeof pricingTierConfiguration];
export function getPlans(): PlanDefinition[] {
  return (Object.values(pricingTierConfiguration) as PlanDefinition[]);
}

