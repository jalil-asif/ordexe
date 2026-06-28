"use client";

import { useMemo } from "react";
import { Lock, Clock, Rocket } from "lucide-react";
import { Card } from "@/components/ui/card";

export function SubscribeTimelineCard() {
  const dates = useMemo(() => {
    const now = new Date();
    const remindDate = new Date(now);
    remindDate.setDate(now.getDate() + 23);
    const paidDate = new Date(now);
    paidDate.setDate(now.getDate() + 30);

    const formatter = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    });

    return {
      remind: formatter.format(remindDate),
      paid: formatter.format(paidDate),
    };
  }, []);

  return (
    <Card className="p-6 sm:p-8 bg-card rounded-2xl relative overflow-hidden">
      <div className="relative">
        {/* Step 1: Today */}
        <div className="flex gap-4 sm:gap-5">
          <div className="flex flex-col items-center shrink-0">
            <div className="size-9 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 font-semibold z-10">
              <Lock className="size-4" />
            </div>
            <div className="w-0.5 bg-border grow -my-1 z-0" />
          </div>
          <div className="pt-1 pb-6">
            <h3 className="text-sm sm:text-base font-semibold text-foreground leading-none">
              Today: Get Instant Access
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Unlock Ordexe&apos;s full features. No limits.
            </p>
          </div>
        </div>

        {/* Step 2: Reminder Date */}
        <div className="flex gap-4 sm:gap-5">
          <div className="flex flex-col items-center shrink-0">
            <div className="size-9 rounded-full bg-muted border border-border text-foreground flex items-center justify-center shrink-0 shadow-2xs z-10">
              <Clock className="size-4 text-muted-foreground" />
            </div>
            <div className="w-0.5 bg-border grow -my-1 z-0" />
          </div>
          <div className="pt-1 pb-6">
            <h3
              suppressHydrationWarning
              className="text-sm sm:text-base font-semibold text-foreground leading-none"
            >
              {dates.remind}: We&apos;ll Remind You
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Get reminders on WhatsApp & email before trial ends
            </p>
          </div>
        </div>

        {/* Step 3: Paid Plan Begins */}
        <div className="flex gap-4 sm:gap-5">
          <div className="flex flex-col items-center shrink-0">
            <div className="size-9 rounded-full bg-muted border border-border text-foreground flex items-center justify-center shrink-0 shadow-2xs z-10">
              <Rocket className="size-4 text-muted-foreground" />
            </div>
          </div>
          <div className="pt-1">
            <h3
              suppressHydrationWarning
              className="text-sm sm:text-base font-semibold text-foreground leading-none"
            >
              {dates.paid}: Paid Plan Begins
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Subscription starts automatically. Cancel anytime in settings.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
