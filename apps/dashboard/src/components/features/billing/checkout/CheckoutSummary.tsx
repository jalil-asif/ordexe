import { Button } from "@ordexe/ui/components/button";
import { formatBillingCycle, formatCurrency } from "@/lib/subscription";
import type { BillingCycle } from "@/types/subscription";

interface CheckoutSummaryProps {
  planName: string;
  cycle: BillingCycle;
  amount: number | null;
  onChange?: () => void;
}

/** Compact "Business · Yearly · ৳17,988" line with a way back to the plan step. */
export function CheckoutSummary({
  planName,
  cycle,
  amount,
  onChange,
}: CheckoutSummaryProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-subtle/40 px-4 py-3">
      <p className="text-sm">
        <span className="font-semibold">{planName}</span>
        <span className="text-muted-foreground"> · {formatBillingCycle(cycle)}</span>
        {amount !== null && (
          <span className="font-semibold"> · {formatCurrency(amount)}</span>
        )}
      </p>
      {onChange && (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto px-0"
          onClick={onChange}
        >
          Change
        </Button>
      )}
    </div>
  );
}
