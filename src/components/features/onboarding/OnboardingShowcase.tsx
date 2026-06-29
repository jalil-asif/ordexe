import React from "react";
import {
  Globe,
  Layers,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface OnboardingShowcaseProps {
  selectedIndustry: string;
}

export function OnboardingShowcase({
  selectedIndustry,
}: OnboardingShowcaseProps) {
  return (
    <div className="hidden md:flex md:col-span-5 bg-muted p-6 sm:p-10 flex-col items-center justify-center relative overflow-hidden md:border-l border-border min-h-[360px]">
      {/* Background ambient radial gradients using globals tokens */}
      <div className="absolute -top-24 -right-24 size-64 rounded-full bg-chart-1/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 size-64 rounded-full bg-chart-2/20 blur-3xl pointer-events-none" />

      {/* Grid texture overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:2rem_2rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

      {/* Hub Showcase Container */}
      <div className="relative z-10 w-full max-w-[260px] flex flex-col items-center">
        {/* Floating Orbit Cards */}
        <div className="w-full relative h-72 flex items-center justify-center select-none">
          {/* Central Core Card */}
          <Card className="w-48 bg-card border-border shadow-lg p-4 relative z-20 text-center space-y-3 rounded-xl animate-pulse duration-1000">
            <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto border border-primary/20">
              <Globe className="size-5" />
            </div>
            <div>
              <h4 className="font-heading font-bold text-sm text-foreground">
                Ordexe Engine
              </h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Meta Storefront Ready
              </p>
            </div>
            <div className="pt-1 border-t border-border flex items-center justify-center gap-1.5 text-[10px] text-foreground font-medium">
              <span className="size-2 rounded-full bg-chart-2" />
              <span>
                Sector:{" "}
                {selectedIndustry ? selectedIndustry.split(" ")[0] : "Active"}
              </span>
            </div>
          </Card>

          {/* Orbit Badge 1: Top Left */}
          <div className="absolute top-2 left-0 bg-card border border-border text-foreground py-1.5 px-3 rounded-xl shadow-md flex items-center gap-2 text-xs font-semibold z-30 transform -rotate-6 hover:scale-105 transition-transform">
            <div className="p-1 rounded-md bg-chart-1 text-foreground">
              <Store className="size-3" />
            </div>
            <span>Virtual Goods</span>
          </div>

          {/* Orbit Badge 2: Top Right */}
          <div className="absolute top-10 right-0 bg-primary text-primary-foreground py-1.5 px-3 rounded-xl shadow-md flex items-center gap-2 text-xs font-semibold z-30 transform rotate-6 hover:scale-105 transition-transform">
            <Sparkles className="size-3.5 fill-current" />
            <span>3D Assets</span>
          </div>

          {/* Orbit Badge 3: Bottom Left */}
          <div className="absolute bottom-6 left-0 bg-secondary text-secondary-foreground py-1.5 px-3 rounded-xl shadow-md flex items-center gap-2 text-xs font-semibold z-30 transform -rotate-3 hover:scale-105 transition-transform">
            <Tag className="size-3.5 text-chart-2" />
            <span>Smart Pricing</span>
          </div>

          {/* Orbit Badge 4: Bottom Right */}
          <div className="absolute bottom-2 right-2 bg-card border border-border text-foreground py-1.5 px-3 rounded-xl shadow-md flex items-center gap-2 text-xs font-semibold z-30 transform rotate-3 hover:scale-105 transition-transform">
            <div className="p-1 rounded-md bg-chart-4 text-white">
              <ShoppingCart className="size-3" />
            </div>
            <span>Meta Checkout</span>
          </div>
        </div>

        {/* Status Caption */}
        <div className="mt-2 text-center z-20">
          <Badge
            variant="outline"
            className="bg-card/80 backdrop-blur-xs border-border text-muted-foreground text-[11px] gap-1.5 py-1"
          >
            <Layers className="size-3 text-primary" />
            <span>Configuring workspace environment</span>
          </Badge>
        </div>
      </div>
    </div>
  );
}
