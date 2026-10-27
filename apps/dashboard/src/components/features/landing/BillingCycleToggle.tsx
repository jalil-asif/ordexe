"use client";

import { cn } from "@ordexe/ui/lib/utils";
import type { BillingCycle } from "@/types/subscription";

interface BillingCycleToggleProps {
  value: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
  /** Shown as a "Save N%" badge on the yearly option when greater than 0. */
  yearlySavingsPercent?: number;
  className?: string;
}

export function BillingCycleToggle({
  value,
  onChange,
  yearlySavingsPercent = 0,
  className,
}: BillingCycleToggleProps) {
  const options: { cycle: BillingCycle; label: string }[] = [
    { cycle: "monthly", label: "Monthly" },
    { cycle: "yearly", label: "Yearly" },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Billing cycle"
      className={cn(
        "h-11 flex items-center p-1 bg-muted rounded-full border border-border/50",
        className,
      )}
    >
      {options.map(({ cycle, label }) => {
        const isActive = value === cycle;
        return (
          <button
            key={cycle}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(cycle)}
            className={cn(
              "flex items-center gap-2 px-5 py-1.5 rounded-full text-sm font-medium transition-all duration-300",
              isActive
                ? "bg-background text-foreground shadow"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
            {cycle === "yearly" && yearlySavingsPercent > 0 && (
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                Save {yearlySavingsPercent}%
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
