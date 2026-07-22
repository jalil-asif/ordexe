"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
}

export function QuantityStepper({ quantity, onChange }: QuantityStepperProps) {
  return (
    <div className="space-y-2 pt-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Quantity
      </h3>
      <div className="flex items-center justify-between p-2 sm:p-2.5 rounded-xl border border-border bg-card">
        <span className="text-sm font-semibold text-foreground px-2">
          Select Quantity
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8 rounded-lg cursor-pointer"
            disabled={quantity <= 1}
            onClick={() => onChange(Math.max(1, quantity - 1))}
          >
            <MinusIcon className="size-3.5" />
          </Button>
          <span className="w-10 text-center font-mono font-bold text-base">
            {quantity}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8 rounded-lg cursor-pointer"
            onClick={() => onChange(quantity + 1)}
          >
            <PlusIcon className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
