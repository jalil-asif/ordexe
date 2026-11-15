/** Under a Pay button: EPS's page is where the payer picks a method and sees the charge. */
export function EpsNote() {
  return (
    <div className="space-y-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/payments/pay-with-eps.png"
        alt="Pay with EPS: Visa, Mastercard, American Express, bKash, Nagad, Rocket and others"
        className="h-8 w-auto"
      />
      <p className="text-xs text-muted-foreground">
        You pay on EPS&apos;s secure page, which adds a 2–3.3% processing charge
        depending on the method.
      </p>
    </div>
  );
}
