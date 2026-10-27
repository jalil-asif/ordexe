import { BanknoteIcon, WalletIcon } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@ordexe/ui/components/radio-group";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  type PaymentMethod,
} from "@ordexe/shared/types/order";

interface PaymentMethodCardProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  /** The store's "How to pay" note. */
  instructions?: string | null;
  brandColor: string;
}

const METHOD_HINTS: Record<PaymentMethod, string> = {
  "cash-on-delivery": "Pay when your order arrives.",
};

/** How the shopper will pay; cash on delivery is the only method for now. */
export function PaymentMethodCard({
  value,
  onChange,
  instructions,
  brandColor,
}: PaymentMethodCardProps) {
  return (
    <div className="p-6 rounded-2xl border border-border bg-card shadow-2xs space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <WalletIcon className="size-4" style={{ color: brandColor }} />
        <h5 className="font-semibold text-base text-foreground">
          Payment method
        </h5>
      </div>

      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as PaymentMethod)}
        className="space-y-3"
        aria-label="Payment method"
      >
        {PAYMENT_METHODS.map((method) => {
          const isSelected = value === method;
          return (
            <label
              key={method}
              htmlFor={`payment-${method}`}
              className="flex items-start gap-3 p-4 border rounded-xl cursor-pointer"
              style={{
                borderColor: isSelected ? brandColor : "var(--border)",
                backgroundColor: isSelected ? `${brandColor}08` : undefined,
              }}
            >
              <RadioGroupItem
                value={method}
                id={`payment-${method}`}
                className="mt-0.5"
                style={
                  isSelected
                    ? { backgroundColor: brandColor, borderColor: brandColor }
                    : undefined
                }
              />
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center gap-2 font-medium text-sm text-foreground">
                  <BanknoteIcon className="size-4 text-muted-foreground" />
                  {PAYMENT_METHOD_LABELS[method]}
                </div>
                <p className="text-xs text-muted-foreground">
                  {METHOD_HINTS[method]}
                </p>
              </div>
            </label>
          );
        })}
      </RadioGroup>

      {instructions && (
        <p className="text-sm text-muted-foreground whitespace-pre-line">
          {instructions}
        </p>
      )}
    </div>
  );
}
