"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { MAX_CART_QUANTITY } from "@/store/use-cart-store";

interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
  /** Units left, when few are. */
  stockLeft?: number | null;
  /** Most the shopper may pick: the units left, when known. */
  max?: number;
}

export function QuantityStepper({
  quantity,
  onChange,
  stockLeft,
  max = MAX_CART_QUANTITY,
}: QuantityStepperProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-foreground">Quantity</span>
        {stockLeft ? (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {stockLeft} left
          </span>
        ) : null}
      </div>
      <div className="inline-flex items-center rounded-xl border border-border bg-card">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 rounded-xl cursor-pointer"
          disabled={quantity <= 1}
          onClick={() => onChange(Math.max(1, quantity - 1))}
          aria-label="Decrease quantity"
        >
          <MinusIcon className="size-4" />
        </Button>
        <span
          className="w-8 text-center font-mono text-sm font-semibold"
          aria-live="polite"
        >
          {quantity}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 rounded-xl cursor-pointer"
          disabled={quantity >= max}
          onClick={() => onChange(Math.min(max, quantity + 1))}
          aria-label="Increase quantity"
        >
          <PlusIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
}
