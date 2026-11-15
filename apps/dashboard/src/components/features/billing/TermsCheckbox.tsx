import Link from "next/link";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import { Label } from "@ordexe/ui/components/label";

interface TermsCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Paying needs it: the API records the Terms version with each payment. */
export function TermsCheckbox({ checked, onChange }: TermsCheckboxProps) {
  return (
    <div className="flex items-start gap-2.5">
      <Checkbox
        id="accept-terms"
        checked={checked}
        onCheckedChange={(value) => onChange(value === true)}
        className="mt-0.5"
      />
      <Label
        htmlFor="accept-terms"
        className="text-sm font-normal leading-snug text-muted-foreground"
      >
        <span>
          I agree to the{" "}
          <Link href="/terms" target="_blank" className="text-foreground underline">
            Terms
          </Link>{" "}
          and the{" "}
          <Link href="/refund" target="_blank" className="text-foreground underline">
            Refund Policy
          </Link>
          . There are no cash refunds; unused time becomes wallet credit.
        </span>
      </Label>
    </div>
  );
}
