/// <reference types="@testing-library/jest-dom" />
import { describe, it, expect, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import {
  getPlans,
  pricingTierConfiguration,
  tierCaps,
  addOns,
  baseRecurringMonthly,
  type PlanDefinition,
} from "../lib/pricing-config";
import PricingPage from "../app/pricing/page";

vi.mock("../components/landing/LandingHeader", () => ({
  LandingHeader: () => <header>Landing Header</header>,
}));
vi.mock("../components/brand/IdeaGPTLogo", () => ({
  IdeaGPTLogo: () => <span>IdeaGPT</span>,
}));

describe("Pricing configuration (Phase 6)", () => {
  it("exports getPlans and PlanDefinition with three ordered plans", () => {
    const plans: PlanDefinition[] = getPlans();
    expect(plans.map((plan) => plan.name)).toEqual([
      "Starter",
      "Pro",
      "Business",
    ]);
    expect(plans.map((plan) => plan.price)).toEqual([0, 49, 299]);
    expect(Object.keys(pricingTierConfiguration)).toEqual([
      "Starter",
      "Pro",
      "Business",
    ]);
  });

  it("keeps prices, tier caps and included add-ons consistent", () => {
    expect(baseRecurringMonthly).toEqual({
      Starter: 0,
      Pro: 49,
      Business: 299,
    });
    expect(pricingTierConfiguration.Pro.price).toBe(baseRecurringMonthly.Pro);
    expect(pricingTierConfiguration.Business.price).toBe(
      baseRecurringMonthly.Business,
    );
    expect(pricingTierConfiguration.Starter.includedAddOns).toEqual(
      addOns.Starter,
    );
    expect(pricingTierConfiguration.Pro.includedAddOns).toEqual(addOns.Pro);
    expect(pricingTierConfiguration.Business.includedAddOns).toEqual(
      addOns.Business,
    );
    expect(tierCaps.Starter.maxProjects).toBeLessThan(
      tierCaps.Pro.maxProjects,
    );
    expect(tierCaps.Pro.maxProjects).toBeLessThan(
      tierCaps.Business.maxProjects,
    );
  });

  it("is configuration-only and makes no billing or checkout claim", () => {
    const source = JSON.stringify(pricingTierConfiguration);
    expect(source).not.toMatch(/stripe|checkout|payment|billing_id/i);
    for (const plan of getPlans()) {
      expect(plan.features.length).toBeGreaterThan(0);
      expect(plan.price).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Pricing page (Phase 6)", () => {
  it("renders the configured plans and states that billing is not live", () => {
    render(<PricingPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /simple plans/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Starter" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Pro" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Business" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Free").length).toBeGreaterThan(0);
    expect(screen.getByText("$49")).toBeInTheDocument();
    expect(screen.getByText("$299")).toBeInTheDocument();
    expect(
      screen.getByText(/upgrade and downgrade flows will be available once billing is connected/i),
    ).toBeInTheDocument();
  });
});
