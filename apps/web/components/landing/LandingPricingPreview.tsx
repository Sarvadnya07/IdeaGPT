"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ArrowUpRight } from "lucide-react";
import { getPlans } from "@/lib/pricing-config";

export function LandingPricingPreview() {
  const plans = getPlans();
  const [activePlan, setActivePlan] = useState<string>("Pro");

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="lp-section lp-hairline bg-[#0b1019]"
    >
      <div className="lp-container">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="lp-eyebrow">Pricing</p>
            <h2
              id="pricing-heading"
              className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-[#f8fafc] sm:text-4xl"
            >
              Start free. Scale when your decisions do.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#a3b0c2]">
              Every plan works with your own AI provider keys. Online payment
              processing is not enabled yet.
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#00e5ff] transition-colors hover:text-white"
          >
            <span>Compare full plan details</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div
          className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3"
          onMouseLeave={() => setActivePlan("Pro")}
        >
          {plans.map((plan) => {
            const isRecommended = plan.name === "Pro";
            const isActive = activePlan === plan.name;
            return (
              <div
                key={plan.name}
                onMouseEnter={() => setActivePlan(plan.name)}
                onFocus={() => setActivePlan(plan.name)}
                className={`relative flex flex-col justify-between gap-8 rounded-2xl border p-6 sm:p-7 transition-all duration-300 ease-out cursor-pointer ${
                  isActive
                    ? "border-[#00c29a]/55 bg-[linear-gradient(180deg,rgba(0,194,154,0.12),rgba(17,25,39,0.96))] shadow-[0_20px_60px_rgba(0,194,154,0.18)] md:-translate-y-2"
                    : "border-slate-400/10 bg-[#111927] hover:border-[#00c29a]/35"
                }`}
              >
                {isRecommended && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-r from-[#00c29a] to-[#00e5ff] text-[#041016] shadow-[0_4px_16px_rgba(0,194,154,0.35)]"
                        : "border border-[#00c29a]/35 bg-[#0f1d24] text-[#00c29a]"
                    }`}
                  >
                    Recommended
                  </span>
                )}
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#f8fafc]">{plan.name}</h3>
                    {isRecommended && (
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider transition-colors duration-300 ${
                          isActive ? "text-[#00e5ff]" : "text-[#00c29a]/80"
                        }`}
                      >
                        15 projects
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold tracking-[-0.03em] text-[#f8fafc]">
                      ${plan.price}
                    </span>
                    <span className="text-[13px] text-[#718096]">/ month</span>
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-[#a3b0c2]">
                    {plan.tagline}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-slate-400/10 pt-5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-[13px] text-[#a3b0c2]">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 transition-colors duration-300 ${
                            isActive ? "text-[#00c29a]" : "text-[#718096]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={plan.price === 0 ? "/sign-up" : "/pricing"}
                  className={`w-full transition-all duration-300 ${
                    isActive ? "lp-btn-primary" : "lp-btn-secondary"
                  }`}
                >
                  {plan.price === 0 ? "Get Started" : "View plan details"}
                </Link>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-[#718096]">
          Prices and features are read from the application pricing configuration.
          Billing is not yet connected, so paid plans currently show plan details.
        </p>
      </div>
    </section>
  );
}
