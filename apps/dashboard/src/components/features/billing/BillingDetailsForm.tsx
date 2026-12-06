"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@ordexe/shared/lib/https";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { PhoneInput } from "@ordexe/ui/components/phone-input";
import { phoneProblem } from "@ordexe/shared/lib/phone";
import { Label } from "@ordexe/ui/components/label";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useBillingDetails, useSaveBillingDetails } from "@/hooks/use-billing";
import { useMemberPermissions } from "@/components/guards/StorePermissions";
import { toastMutationError } from "@/lib/mutation-errors";
import type { BillingDetails } from "@/types/billing";
import { Permission } from "@/lib/permissions";

const FIELDS: { key: keyof BillingDetails; label: string; type?: string; optional?: boolean }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Billing email", type: "email" },
  { key: "phone", label: "Mobile number" },
  { key: "address", label: "Address" },
  { key: "city", label: "City" },
  { key: "state", label: "District / state", optional: true },
  { key: "postcode", label: "Postcode" },
];

interface BillingDetailsFormProps {
  storePublicId: string;
  submitLabel?: string;
}

/**
 * Who pays: EPS needs all of it, and invoices and billing emails use it.
 * Unsaved details start from the owner's account.
 */
export function BillingDetailsForm({
  storePublicId,
  submitLabel = "Save billing details",
}: BillingDetailsFormProps) {
  const { data, isLoading, isError } = useBillingDetails(storePublicId);
  if (isError && !data) {
    return (
      <p className="text-sm text-destructive">
        Billing details could not be loaded. Refresh the page to try again.
      </p>
    );
  }
  if (isLoading || !data) return <Skeleton className="h-64 rounded-xl" />;
  return (
    <DetailsFields
      // Once saved, here or in the other form on the page, show what was saved.
      key={JSON.stringify(data.details)}
      storePublicId={storePublicId}
      initial={data.details}
      submitLabel={submitLabel}
    />
  );
}

function DetailsFields({
  storePublicId,
  initial,
  submitLabel,
}: Required<BillingDetailsFormProps> & { initial: BillingDetails }) {
  const [details, setDetails] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof BillingDetails, string>>>({});
  const save = useSaveBillingDetails(storePublicId);
  // By its own store, not the layout's: the upgrade dialog shows this form above every store.
  const canManageBilling = useMemberPermissions(storePublicId).can(Permission.BILLING_MANAGE);
  // The pay dialog's form and the billing card's can be on the page together.
  const id = useId();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const phone = phoneProblem(details.phone ?? "");
    setErrors(phone ? { phone } : {});
    if (phone) return;
    save.mutate(details, {
      onSuccess: () => toast.success("Billing details saved"),
      onError: (error) => {
        const fields = error instanceof ApiError ? error.fields : undefined;
        if (!fields) return toastMutationError(error);
        setErrors(fields);
      },
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ key, label, type, optional }) => (
          <div key={key} className={key === "address" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
            <Label htmlFor={`${id}-${key}`}>
              {label}
              {optional && <span className="text-muted-foreground font-normal"> (optional)</span>}
            </Label>
            {key === "phone" ? (
              <PhoneInput
                id={`${id}-${key}`}
                value={details.phone}
                required
                onChange={(phone) => setDetails({ ...details, phone })}
                disabled={!canManageBilling}
                aria-invalid={Boolean(errors.phone)}
              />
            ) : (
              <Input
                id={`${id}-${key}`}
                type={type ?? "text"}
                value={details[key] ?? ""}
                required={!optional}
                onChange={(e) => setDetails({ ...details, [key]: e.target.value })}
                disabled={!canManageBilling}
                aria-invalid={Boolean(errors[key])}
              />
            )}
            {errors[key] && <p className="text-xs text-destructive">{errors[key]}</p>}
          </div>
        ))}
      </div>
      {canManageBilling && (
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving..." : submitLabel}
        </Button>
      )}
    </form>
  );
}
