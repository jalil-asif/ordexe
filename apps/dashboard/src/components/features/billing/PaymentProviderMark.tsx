import { PAYMENT_PROVIDER_COLORS } from "@/types/billing";
import { cn } from "@ordexe/ui/lib/utils";

interface PaymentProviderMarkProps {
  provider: string;
  label: string;
  className?: string;
}

/** Brand-colored initial for a payment provider (no logo assets are bundled). */
export function PaymentProviderMark({
  provider,
  label,
  className,
}: PaymentProviderMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white",
        className,
      )}
      style={{
        backgroundColor: PAYMENT_PROVIDER_COLORS[provider] ?? "var(--primary)",
      }}
    >
      {label.charAt(0).toUpperCase()}
    </span>
  );
}
