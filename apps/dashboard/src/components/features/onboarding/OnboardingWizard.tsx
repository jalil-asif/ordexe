"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronsUpDown, Check, ArrowRight } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Card } from "@ordexe/ui/components/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingShowcase } from "./OnboardingShowcase";
import { OnboardingFooter } from "./OnboardingFooter";
import { useOnboardingStore } from "@/store/use-onboarding-store";
import { parsePlanIntent } from "@/lib/subscription";
import { CityCombobox } from "./CityCombobox";
import { type LocationResult } from "@/services/location.service";
import { Label } from "@ordexe/ui/components/label";
import { ReceivedInvitationsList } from "@/components/features/invitations/ReceivedInvitationsList";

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
  const searchParams = useSearchParams();
  const { category, setCategory, location, setLocation, setPlanIntent } =
    useOnboardingStore();

  // Keep a plan chosen on the pricing page for the final onboarding step.
  useEffect(() => {
    const planIntent = parsePlanIntent(searchParams);
    if (planIntent) setPlanIntent(planIntent);
  }, [searchParams, setPlanIntent]);

  return (
    <div className="flex flex-col h-screen">
      {/* Top Navigation */}
      <OnboardingNavbar />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center gap-4 p-4 sm:p-6 md:p-10">
        {/* Invited team members can join a store instead of creating one. */}
        <ReceivedInvitationsList className="w-full max-w-4xl" />

        <Card className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 overflow-hidden p-0">
          {/* Left Column: Form & Selection */}
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-card z-10">
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-heading font-medium">
                  Welcome to Ordexe
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Let&apos;s get started by setting up your basic details.
                </p>
              </div>

              <div className="space-y-6 mt-8">
                {/* Shadcn DropdownMenu for Industry Selection */}
                <div className="space-y-2">
                  <Label>
                    Industry category
                    <span className="text-destructive">*</span>
                  </Label>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full justify-between"
                      >
                        <span
                          className={
                            category
                              ? "font-medium text-foreground"
                              : "text-muted-foreground"
                          }
                        >
                          {category || "Select industry..."}
                        </span>
                        <ChevronsUpDown className="size-4 text-muted-foreground shrink-0" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="max-h-70">
                      {INDUSTRIES.map((industry) => {
                        const isSelected = category === industry;
                        return (
                          <DropdownMenuItem
                            key={industry}
                            onClick={() => setCategory(industry)}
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

                {/* City Selection */}
                <div className="space-y-2">
                  <Label>
                    City <span className="text-destructive">*</span>
                  </Label>
                  <CityCombobox
                    value={location?.label || ""}
                    onChange={(loc: LocationResult | null) => setLocation(loc)}
                  />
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
                onClick={() => router.push("/onboarding/store")}
                disabled={!category || !location}
              >
                Continue
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>

          {/* Right Column: Tailored Ordexe Showcase (Hidden on mobile) */}
          <OnboardingShowcase selectedIndustry={category} />
        </Card>
      </main>

      {/* Footer */}
      <OnboardingFooter />
    </div>
  );
}
