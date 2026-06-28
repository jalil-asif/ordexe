"use client";

import React from "react";
import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingFooter } from "./OnboardingFooter";
import { SubscribeTimelineCard } from "./SubscribeTimelineCard";
import { SubscribeFeaturesCollapsible } from "./SubscribeFeaturesCollapsible";
import { SubscribeActions } from "./SubscribeActions";

export function SubscribeWizard() {
  return (
    <div className="min-h-screen bg-subtle dark:bg-background flex flex-col font-sans selection:bg-primary/20 selection:text-primary relative overflow-hidden">
      {/* Subtle ambient gradient glows using design tokens */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-75 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-75 h-75 bg-chart-2/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navigation */}
      <OnboardingNavbar step={2} totalSteps={3} stepTitle="Activate Trial" />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 z-10">
        <div className="w-full max-w-xl mx-auto space-y-6">
          {/* Header Title */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
              Get Your First Month for ৳100
            </h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Experience the full power of Ordexe commerce engine with zero
              limitations during your trial.
            </p>
          </div>

          {/* Modular Timeline Card */}
          <SubscribeTimelineCard />

          {/* Modular Expandable Features Section */}
          <SubscribeFeaturesCollapsible />

          {/* Modular Actions Section */}
          <SubscribeActions />
        </div>
      </main>

      {/* Reusable Footer */}
      <OnboardingFooter />
    </div>
  );
}
