import { CheckIcon } from "lucide-react";
import { cn } from "@ordexe/ui/lib/utils";
import { CHECKOUT_STEPS, type CheckoutStep } from "./checkout-state";

export function CheckoutStepper({ current }: { current: CheckoutStep }) {
  const currentIndex = CHECKOUT_STEPS.findIndex(({ step }) => step === current);

  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-4">
      {CHECKOUT_STEPS.map(({ step, label }, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <li key={step} className="flex items-center gap-2 sm:gap-4">
            <div
              className="flex items-center gap-2"
              aria-current={isCurrent ? "step" : undefined}
            >
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full text-xs font-semibold border",
                  isDone && "bg-primary border-primary text-primary-foreground",
                  isCurrent && "border-primary text-primary",
                  !isDone && !isCurrent && "border-border text-muted-foreground",
                )}
              >
                {isDone ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  "text-xs sm:text-sm font-medium",
                  isCurrent ? "text-foreground" : "text-muted-foreground",
                  !isCurrent && "hidden sm:inline",
                )}
              >
                {label}
              </span>
            </div>
            {index < CHECKOUT_STEPS.length - 1 && (
              <span aria-hidden className="h-px w-6 sm:w-10 bg-border" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
