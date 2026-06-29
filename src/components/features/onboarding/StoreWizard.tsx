"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingFooter } from "./OnboardingFooter";
import { StoreCreateForm } from "./StoreCreateForm";
import { StoreMobilePreview } from "./StoreMobilePreview";

export function StoreWizard() {
  return (
    <div className="min-h-screen bg-subtle flex flex-col font-sans selection:bg-primary/20 selection:text-primary relative overflow-hidden">
      <OnboardingNavbar step={2} totalSteps={3} stepTitle="Create Storefront" />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-10 z-10">
        <Card className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden p-0 rounded-2xl">
          <div className="lg:col-span-6 flex flex-col justify-between bg-card z-10">
            <StoreCreateForm />
          </div>
          <StoreMobilePreview />
        </Card>
      </main>

      <OnboardingFooter />
    </div>
  );
}
