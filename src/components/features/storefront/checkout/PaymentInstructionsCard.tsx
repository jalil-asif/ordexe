import { WalletIcon } from "lucide-react";

interface PaymentInstructionsCardProps {
  text: string;
  brandColor: string;
}

/** The store's "How to pay" note, shown above the Place Order button. */
export function PaymentInstructionsCard({
  text,
  brandColor,
}: PaymentInstructionsCardProps) {
  return (
    <div className="p-6 rounded-2xl border border-border bg-card shadow-2xs space-y-3">
      <div className="flex items-center gap-2">
        <WalletIcon className="size-4" style={{ color: brandColor }} />
        <h5 className="font-semibold text-base text-foreground">How to pay</h5>
      </div>
      <p className="text-sm text-muted-foreground whitespace-pre-line">
        {text}
      </p>
    </div>
  );
}
