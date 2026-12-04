import { formatMoney } from "@ordexe/shared/lib/format";

interface AmountSummaryProps {
  unitPrice: string | number;
  /** Months the price covers: more than 1 when an offer prepaid several. */
  cycles?: number;
  discountName?: string | null;
  discountAmount?: string | number;
  creditAmount: string | number;
  walletAmount: string | number;
  amountDue: string | number;
  /** "To pay", or "Paid" on a paid invoice. */
  dueLabel?: string;
}

/**
 * Price, then what an offer, credit and the wallet take off, then what is left to pay.
 * What goes back to the wallet has a row too, so the rows add up: credit
 * beyond the price, or the top-up to EPS's ৳5 minimum.
 */
export function AmountSummary({
  unitPrice,
  cycles = 1,
  discountName,
  discountAmount = 0,
  creditAmount,
  walletAmount,
  amountDue,
  dueLabel = "To pay",
}: AmountSummaryProps) {
  const discount = Number(discountAmount);
  const credit = Number(creditAmount);
  const wallet = Number(walletAmount);
  // In paisa, so float noise doesn't show a ৳0 row.
  const toWallet =
    Math.round((credit + wallet + Number(amountDue) - Number(unitPrice) + discount) * 100) / 100;
  return (
    <dl className="text-sm divide-y divide-border">
      <Row
        label={cycles > 1 ? `Price for ${cycles} months` : "Price"}
        value={formatMoney(unitPrice)}
      />
      {discount > 0 && (
        <Row label={discountName ?? "Discount"} value={`−${formatMoney(discount)}`} />
      )}
      {credit > 0 && (
        <Row label="Credit from your current plan" value={`−${formatMoney(credit)}`} />
      )}
      {wallet > 0 && <Row label="From your wallet" value={`−${formatMoney(wallet)}`} />}
      {toWallet > 0 && <Row label="Added to your wallet" value={`+${formatMoney(toWallet)}`} />}
      <Row label={dueLabel} value={formatMoney(amountDue)} strong />
    </dl>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-2 ${strong ? "font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted-foreground"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
