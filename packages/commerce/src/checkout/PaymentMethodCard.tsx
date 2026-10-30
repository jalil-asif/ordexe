import { BanknoteIcon, WalletIcon } from "lucide-react";
import { CASH_ON_DELIVERY_LABEL } from "@ordexe/shared/types/order";

interface PaymentMethodCardProps {
  brandColor: string;
}

/** How the shopper will pay: cash on delivery, the only way for now. */
export function PaymentMethodCard({ brandColor }: PaymentMethodCardProps) {
  return (
    <div className="p-6 rounded-2xl border border-border bg-card shadow-2xs space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <WalletIcon className="size-4" style={{ color: brandColor }} />
        <h5 className="font-semibold text-base text-foreground">
          Payment method
        </h5>
      </div>

      <div
        className="flex items-start gap-3 p-4 border rounded-xl"
        style={{ borderColor: brandColor, backgroundColor: `${brandColor}08` }}
      >
        <BanknoteIcon className="size-4 mt-0.5 text-muted-foreground" />
        <div className="flex-1 space-y-0.5">
          <p className="font-medium text-sm text-foreground">
            {CASH_ON_DELIVERY_LABEL}
          </p>
          <p className="text-xs text-muted-foreground">
            Pay when your order arrives.
          </p>
        </div>
      </div>
    </div>
  );
}
