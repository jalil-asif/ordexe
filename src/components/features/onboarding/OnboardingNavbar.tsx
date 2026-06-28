import React from "react";
import Link from "next/link";
import { Command, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface OnboardingNavbarProps {
  step?: number;
  totalSteps?: number;
  stepTitle?: string;
}

export function OnboardingNavbar({
  step = 1,
  totalSteps = 3,
  stepTitle = "Storefront setup",
}: OnboardingNavbarProps = {}) {
  return (
    <header className="w-full border-b border-border bg-card sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
          <Command className="size-4" />
        </div>
        <span className="font-heading font-bold text-lg tracking-tight text-foreground">
          Ordexe
        </span>
        <Badge variant="outline" className="hidden sm:inline-flex border-border text-muted-foreground ml-2">
          Onboarding Workspace
        </Badge>
      </div>
      
      <div className="flex items-center gap-4">
        <span className="text-xs font-medium text-muted-foreground hidden md:inline-block">
          Step {step} of {totalSteps}: {stepTitle}
        </span>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer" asChild>
          <Link href="#">
            <span>Log out</span>
            <LogOut className="size-3.5" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
