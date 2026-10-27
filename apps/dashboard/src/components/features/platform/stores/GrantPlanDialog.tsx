"use client";

import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ordexe/ui/components/field";
import { Input } from "@ordexe/ui/components/input";
import { NativeSelect, NativeSelectOption } from "@ordexe/ui/components/native-select";
import { Textarea } from "@ordexe/ui/components/textarea";
import { useSubscriptionPlans } from "@/hooks/use-billing";
import { useGrantStorePlan } from "@/hooks/use-platform-stores";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";
import { formatAmount, formatBillingCycle } from "@/lib/subscription";
import { grantPlanFormSchema, type GrantPlanFormValues } from "@/schemas/platform.schema";
import type { PlatformStore } from "@/types/billing";
import type { BillingCycle, SubscriptionPlanKey } from "@/types/subscription";

interface GrantPlanDialogProps {
  store: PlatformStore | null;
  onOpenChange: (open: boolean) => void;
}

export function GrantPlanDialog({ store, onOpenChange }: GrantPlanDialogProps) {
  return (
    <Dialog open={Boolean(store)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {store && (
          // Keyed so the form resets for each store.
          <GrantPlanForm key={store.id} store={store} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface PriceOption {
  id: string;
  planKey: SubscriptionPlanKey;
  planName: string;
  billingCycle: BillingCycle;
  unitPrice: number | null;
}

/** Purchasable prices with ids; the free plan is assigned automatically. */
function usePriceOptions(): { options: PriceOption[]; isReady: boolean } {
  const { plans, isReady } = useSubscriptionPlans();
  const options = useMemo(
    () =>
      plans
        .filter((plan) => plan.key !== "basic")
        .flatMap((plan) =>
          plan.prices.flatMap((price) =>
            price.id
              ? [
                  {
                    id: price.id,
                    planKey: plan.key,
                    planName: plan.name,
                    billingCycle: price.billingCycle,
                    unitPrice: price.unitPrice,
                  },
                ]
              : [],
          ),
        ),
    [plans],
  );
  return { options, isReady };
}

function GrantPlanForm({ store, onDone }: { store: PlatformStore; onDone: () => void }) {
  const { options, isReady } = usePriceOptions();
  const grantPlan = useGrantStorePlan();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<GrantPlanFormValues>({
    resolver: zodResolver(grantPlanFormSchema),
    defaultValues: {
      subscriptionPriceId: "",
      cycleEndsAt: "",
      amount: "",
      reference: "",
      note: "",
    },
  });

  const [priceId, cycleEndsAt] = useWatch({
    control,
    name: ["subscriptionPriceId", "cycleEndsAt"],
  });
  const selected = options.find((option) => option.id === priceId);
  const current = store.subscription;
  const isRenewal = Boolean(
    selected && current && !current.isFree && current.planKey === selected.planKey,
  );

  const periodHint = (() => {
    if (cycleEndsAt) {
      return `Active until ${format(new Date(`${cycleEndsAt}T00:00:00`), "dd MMM yyyy")}.`;
    }
    if (!selected) return "Leave empty to grant one billing cycle.";
    const cycle = formatBillingCycle(selected.billingCycle).toLowerCase();
    return isRenewal && current
      ? `Extends the current period by one ${cycle} cycle from ${format(new Date(current.cycleEndsAt), "dd MMM yyyy")}.`
      : `Starts today and runs one ${cycle} cycle.`;
  })();

  const onSubmit = (values: GrantPlanFormValues) => {
    grantPlan.mutate(
      {
        storeId: store.id,
        payload: {
          subscriptionPriceId: values.subscriptionPriceId,
          // End of the chosen day in the admin's timezone.
          cycleEndsAt: values.cycleEndsAt
            ? new Date(`${values.cycleEndsAt}T23:59:59`).toISOString()
            : undefined,
          amount: values.amount || undefined,
          reference: values.reference || undefined,
          note: values.note,
        },
      },
      {
        onSuccess: ({ store: updated }) => {
          toast.success(
            `${updated.subscription?.planName ?? "Plan"} granted to ${updated.name}`,
          );
          onDone();
        },
        onError: (error) => {
          toast.error(error.message || "Could not grant the plan", {
            description: formatApiErrorDetails(error),
          });
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <DialogHeader>
        <DialogTitle>Change plan</DialogTitle>
        <DialogDescription>
          {store.name} is on{" "}
          <strong>{current ? current.planName : "no plan"}</strong>
          {current && !current.isFree
            ? ` until ${format(new Date(current.cycleEndsAt), "dd MMM yyyy")}`
            : ""}
          . The change applies immediately and is recorded on the billing
          ledger with your reason.
        </DialogDescription>
      </DialogHeader>

      <Field data-invalid={Boolean(errors.subscriptionPriceId)}>
        <FieldLabel htmlFor="grant-price">Plan</FieldLabel>
        <FieldContent>
          <NativeSelect
            id="grant-price"
            className="w-full"
            disabled={!isReady}
            aria-invalid={Boolean(errors.subscriptionPriceId)}
            {...register("subscriptionPriceId")}
          >
            <NativeSelectOption value="">
              {isReady ? "Choose a plan" : "Loading plans..."}
            </NativeSelectOption>
            {options.map((option) => (
              <NativeSelectOption key={option.id} value={option.id}>
                {option.planName} · {formatBillingCycle(option.billingCycle)} ·{" "}
                {option.unitPrice === null ? "Custom price" : formatAmount(option.unitPrice)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </FieldContent>
        <FieldError errors={[errors.subscriptionPriceId]} />
      </Field>

      <Field data-invalid={Boolean(errors.cycleEndsAt)}>
        <FieldLabel htmlFor="grant-ends">
          End date <span className="text-muted-foreground font-normal">(optional)</span>
        </FieldLabel>
        <FieldContent>
          <Input
            id="grant-ends"
            type="date"
            min={format(new Date(), "yyyy-MM-dd")}
            aria-invalid={Boolean(errors.cycleEndsAt)}
            {...register("cycleEndsAt")}
          />
          <FieldDescription>{periodHint}</FieldDescription>
        </FieldContent>
        <FieldError errors={[errors.cycleEndsAt]} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.amount)}>
          <FieldLabel htmlFor="grant-amount">
            Amount received <span className="text-muted-foreground font-normal">(৳)</span>
          </FieldLabel>
          <FieldContent>
            <Input
              id="grant-amount"
              inputMode="decimal"
              placeholder="0"
              aria-invalid={Boolean(errors.amount)}
              {...register("amount")}
            />
          </FieldContent>
          <FieldError errors={[errors.amount]} />
        </Field>

        <Field data-invalid={Boolean(errors.reference)}>
          <FieldLabel htmlFor="grant-reference">Reference</FieldLabel>
          <FieldContent>
            <Input
              id="grant-reference"
              autoComplete="off"
              placeholder="Invoice or transaction no."
              aria-invalid={Boolean(errors.reference)}
              {...register("reference")}
            />
          </FieldContent>
          <FieldError errors={[errors.reference]} />
        </Field>
      </div>

      <Field data-invalid={Boolean(errors.note)}>
        <FieldLabel htmlFor="grant-note">Reason</FieldLabel>
        <FieldContent>
          <Textarea
            id="grant-note"
            rows={2}
            maxLength={500}
            placeholder="e.g. Enterprise contract signed, paid by bank transfer"
            aria-invalid={Boolean(errors.note)}
            {...register("note")}
          />
        </FieldContent>
        <FieldError errors={[errors.note]} />
      </Field>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={grantPlan.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={grantPlan.isPending || !isReady}>
          {grantPlan.isPending && <Loader2 className="animate-spin" />}
          Grant plan
        </Button>
      </DialogFooter>
    </form>
  );
}
