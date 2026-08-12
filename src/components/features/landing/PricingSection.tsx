"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function PricingSection() {
  const [isAnnual, setIsAnnual] = React.useState(true);

  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_70%)] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 md:px-8 relative z-10">
        <div className="flex flex-col items-center text-center space-y-3 mb-10">
          <h2 className="font-heading text-3xl sm:text-4xl font-medium">
            Plans and Pricing
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
            Receive unlimited credits when you pay yearly, and save on your
            plan.
          </p>

          {/* Toggle */}
          <div className="h-11 mt-6 flex items-center p-1 bg-muted rounded-full border border-border/50">
            <button
              onClick={() => setIsAnnual(false)}
              className={cn(
                "px-5 py-1.5 rounded-full text-sm font-medium transition-all duration-300",
                !isAnnual
                  ? "bg-background text-foreground shadow"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={cn(
                "flex items-center gap-2 px-5 py-1.5 rounded-full text-sm font-medium transition-all duration-300",
                isAnnual
                  ? "bg-background text-foreground shadow"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Annual
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                Save 35%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start max-w-5xl mx-auto">
          {/* Free Plan */}
          <Card className="flex flex-col h-full">
            <CardHeader>
              <CardTitle className="text-xl font-medium">Free</CardTitle>
              <div className="mt-4 flex items-baseline text-5xl font-semibold tracking-tight">
                ৳0
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Per user/month, billed {isAnnual ? "annually" : "monthly"}
              </p>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm font-semibold text-foreground mb-5">
                For your hobby projects
              </p>
              <ul className="space-y-3.5">
                {[
                  "Free e-mail alerts",
                  "3-minute checks",
                  "Automatic data enrichment",
                  "10 monitors",
                  "Up to 3 seats",
                ].map((feature, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm text-muted-foreground"
                  >
                    <div className="h-4 w-4 rounded-full bg-green-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-2.5 w-2.5 text-white stroke-3" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="mt-6">
              <Button variant="outline" className="w-full h-11">
                Get started for free
              </Button>
            </CardFooter>
          </Card>

          {/* Pro Plan */}
          <Card className="flex flex-col h-full">
            <CardHeader>
              <div className="flex items-center gap-3">
                <CardTitle className="text-xl font-medium">Business</CardTitle>
                <Badge
                  variant="secondary"
                  className="bg-orange-500/15 text-orange-600 hover:bg-orange-500/20 border-orange-500/20 shadow-none px-2.5 py-0.5 text-xs font-semibold"
                >
                  🔥 Popular
                </Badge>
              </div>
              <div className="mt-4 flex items-baseline text-5xl font-semibold tracking-tight">
                ৳{isAnnual ? "500" : "750"}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Per user/month, billed {isAnnual ? "annually" : "monthly"}
              </p>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm font-semibold text-foreground mb-5">
                Great for small businesses
              </p>
              <ul className="space-y-3.5">
                {[
                  "Unlimited phone calls",
                  "30 second checks",
                  "Single-user account",
                  "20 monitors",
                  "Up to 6 seats",
                ].map((feature, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm text-muted-foreground"
                  >
                    <div className="h-4 w-4 rounded-full bg-green-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-2.5 w-2.5 text-white stroke-3" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="">
              <Button variant="outline" className="w-full h-11">
                Get started with Pro
              </Button>
            </CardFooter>
          </Card>

          {/* Enterprise Plan */}
          <Card className="flex flex-col h-full bg-zinc-950/80 text-zinc-50 border-zinc-800/60">
            {/* Faint grid background on dark card */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_80%)] pointer-events-none" />

            <CardHeader>
              <CardTitle className="text-xl font-medium text-zinc-50">
                Enterprise
              </CardTitle>
              <div className="mt-4 flex items-baseline text-5xl font-semibold tracking-tight text-zinc-50">
                Custom
              </div>
              <p className="text-xs text-zinc-400 mt-2">
                Per user/month, billed {isAnnual ? "annually" : "monthly"}
              </p>
            </CardHeader>
            <CardContent className="flex-1 relative z-10">
              <p className="text-sm font-semibold text-zinc-50 mb-5">
                For multiple teams
              </p>
              <ul className="space-y-3.5">
                {[
                  "Everything in Pro",
                  "Up to 5 team members",
                  "100 monitors",
                  "15 status pages",
                  "200+ integrations",
                ].map((feature, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm text-zinc-300"
                  >
                    <div className="h-4 w-4 rounded-full bg-zinc-50 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-2.5 w-2.5 text-zinc-950 stroke-3" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="mt-6">
              <Button className="w-full h-11 bg-zinc-50 text-zinc-950 hover:bg-zinc-200">
                Get started with Enterprise
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
}
