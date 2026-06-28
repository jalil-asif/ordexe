"use client";

import React, { useState } from "react";
import { ChevronDown, Store, Sparkles, Zap, Shield } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function SubscribeFeaturesCollapsible() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col items-center pt-1">
      <Collapsible
        open={isOpen}
        onOpenChange={setIsOpen}
        className="w-full flex flex-col items-center"
      >
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-card border border-border hover:bg-muted/60 text-sm font-medium text-foreground transition-all cursor-pointer shadow-2xs group"
          >
            <span>What&apos;s included</span>
            <ChevronDown
              className={`size-4 text-muted-foreground transition-transform duration-200 ${
                isOpen ? "rotate-180" : "group-hover:translate-y-0.5"
              }`}
            />
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent className="w-full mt-4 space-y-2 overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down transition-all">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-4 rounded-xl bg-card border border-border shadow-2xs">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground p-2 rounded-lg bg-muted/40">
              <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                <Store className="size-3.5" />
              </div>
              <span className="font-medium">Unlimited Meta Storefronts</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground p-2 rounded-lg bg-muted/40">
              <div className="p-1.5 rounded-md bg-chart-1/20 text-foreground">
                <Sparkles className="size-3.5" />
              </div>
              <span className="font-medium">3D & VR Showroom Engine</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground p-2 rounded-lg bg-muted/40">
              <div className="p-1.5 rounded-md bg-chart-2/20 text-foreground">
                <Zap className="size-3.5" />
              </div>
              <span className="font-medium">0% Transaction Fees</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground p-2 rounded-lg bg-muted/40">
              <div className="p-1.5 rounded-md bg-muted text-muted-foreground">
                <Shield className="size-3.5" />
              </div>
              <span className="font-medium">24/7 Priority VIP Support</span>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
