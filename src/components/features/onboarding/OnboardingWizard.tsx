"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingShowcase } from "./OnboardingShowcase";
import { OnboardingFooter } from "./OnboardingFooter";

const INDUSTRIES = [
  "Metaverse & Virtual Goods",
  "Fashion & Apparel",
  "Food & Beverage Delivery",
  "Health, Wellness & Beauty",
  "Digital Art & Collectibles",
  "Electronics & Gadgets",
  "Software & SaaS Subscriptions",
  "Education & Online Courses",
  "Home & Architectural Design",
  "Other Meta Business",
];

export function OnboardingWizard() {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState<string>("");

  return (
    <div className="min-h-screen bg-subtle dark:bg-background flex flex-col font-sans selection:bg-primary/20 selection:text-primary">
      {/* Top Navigation */}
      <OnboardingNavbar />

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-10">
        <Card className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 overflow-hidden p-0">
          {/* Left Column: Form & Selection */}
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-card z-10">
            <div>
              <div className="mb-6">
                <h1 className="text-xl sm:text-2xl font-heading font-bold tracking-tight text-foreground">
                  Select your industry
                </h1>
                <p className="text-sm text-muted-foreground mt-1.5">
                  Choose your category to customize your store setup.
                </p>
              </div>

              <div className="space-y-6 mt-8">
                {/* Shadcn DropdownMenu for Industry Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-foreground block">
                    Industry Category{" "}
                    <span className="text-destructive">*</span>
                  </label>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full justify-between h-12 px-4 bg-background border-border text-foreground hover:bg-muted/50 transition-all font-normal text-sm cursor-pointer"
                      >
                        <span
                          className={
                            selectedIndustry
                              ? "font-medium text-foreground"
                              : "text-muted-foreground"
                          }
                        >
                          {selectedIndustry || "Select industry..."}
                        </span>
                        <ChevronsUpDown className="size-4 text-muted-foreground shrink-0" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="max-h-70">
                      {INDUSTRIES.map((industry) => {
                        const isSelected = selectedIndustry === industry;
                        return (
                          <DropdownMenuItem
                            key={industry}
                            onClick={() => setSelectedIndustry(industry)}
                            className={`cursor-pointer py-2.5 px-3 rounded-lg flex items-center justify-between text-sm ${
                              isSelected
                                ? "bg-muted font-medium text-foreground"
                                : "text-foreground/80 hover:text-foreground"
                            }`}
                          >
                            <span className="truncate pr-2">{industry}</span>
                            {isSelected && (
                              <Check className="size-4 text-primary shrink-0" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>

            {/* Bottom Continue Action */}
            <div className="pt-10 mt-6 border-t border-border-light flex items-center justify-between">
              <span className="text-xs text-muted-foreground hidden sm:inline">
                You can update this anytime in settings
              </span>
              <Button
                size="lg"
                variant="default"
                onClick={() => router.push("/onboarding/store")}
                disabled={!selectedIndustry}
                className="w-full sm:w-auto px-8 h-11 gap-2 cursor-pointer ml-auto font-semibold"
              >
                <span>Continue</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>

          {/* Right Column: Tailored Ordexe Showcase (Hidden on mobile) */}
          <OnboardingShowcase selectedIndustry={selectedIndustry} />
        </Card>
      </main>

      {/* Footer */}
      <OnboardingFooter />
    </div>
  );
}
