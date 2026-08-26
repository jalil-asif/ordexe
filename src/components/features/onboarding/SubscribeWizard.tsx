"use client";

import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingFooter } from "./OnboardingFooter";
import { SubscribeTimelineCard } from "./SubscribeTimelineCard";
import { SubscribeFeaturesCollapsible } from "./SubscribeFeaturesCollapsible";
import { SubscribeActions } from "./SubscribeActions";

export function SubscribeWizard() {
  return (
    <div className="min-h-screen bg-subtle dark:bg-background flex flex-col font-sans relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-75 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-75 h-75 bg-chart-2/10 rounded-full blur-3xl pointer-events-none" />

      <OnboardingNavbar step={3} totalSteps={3} stepTitle="Activate trial" />

      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 z-10">
        <div className="w-full max-w-xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-heading font-medium tracking-tight text-foreground">
              Get Your First Month for ৳100
            </h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Experience the full power of Ordexe commerce engine with zero
              limitations during your trial.
            </p>
          </div>

          <SubscribeTimelineCard />
          <SubscribeFeaturesCollapsible />
          <SubscribeActions />
        </div>
      </main>
      <OnboardingFooter />
    </div>
  );
}
