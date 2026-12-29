import React from "react";
import "./landing.css";
import {
  LandingHeader,
  LandingHero,
  LandingTrustAndCredibility,
  LandingFeatureCards,
  LandingHowItWorks,
  LandingProductShowcase,
  LandingUseCases,
  LandingPricingPreview,
  LandingFaqAndCta,
  LandingFooter,
} from "../components/landing";

export default function LandingPage() {
  return (
    <div className="landing-root flex min-h-screen flex-col overflow-x-hidden antialiased">
      <LandingHeader />
      <main className="flex-1">
        <LandingHero />
        <LandingTrustAndCredibility />
        <LandingFeatureCards />
        <LandingHowItWorks />
        <LandingProductShowcase />
        <LandingUseCases />
        <LandingPricingPreview />
        <LandingFaqAndCta />
      </main>
      <LandingFooter />
    </div>
  );
}
