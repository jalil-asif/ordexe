import { Check, Minus } from "lucide-react";

/** A comparison cell: text for limits, a check or dash for toggles. */
export function ComparisonValue({ value }: { value: string | boolean }) {
  if (typeof value === "string") {
    return <span className="text-sm font-medium text-foreground">{value}</span>;
  }

  return value ? (
    <Check aria-label="Included" className="h-5 w-5 mx-auto text-emerald-500" />
  ) : (
    <Minus
      aria-label="Not included"
      className="h-5 w-5 mx-auto text-muted-foreground/30"
    />
  );
}
