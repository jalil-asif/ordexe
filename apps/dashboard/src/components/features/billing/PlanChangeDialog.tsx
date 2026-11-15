"use client";

import { useState } from "react";
import moment from "moment";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  useBillingDetails,
  useBuyPlan,
  useQuote,
  useStoreBilling,
} from "@/hooks/use-billing";
import { toastMutationError } from "@/lib/mutation-errors";
import { formatMoney } from "@ordexe/shared/lib/format";
import { BILLING_PERIODS } from "@/lib/subscription";
import type { PlanChoicePayload } from "@/services/billing.service";
import type { Quote, StoreSubscriptionSummary } from "@/types/billing";
import { AmountSummary } from "./AmountSummary";
import { BillingDetailsForm } from "./BillingDetailsForm";
import { EpsNote } from "./EpsNote";
import { TermsCheckbox } from "./TermsCheckbox";

interface PlanChangeDialogProps {
  storePublicId: string;
  choice: PlanChoicePayload | null;
  onClose: () => void;
}

/** Shows what a plan change costs (the API's quote), then buys it. */
export function PlanChangeDialog({ storePublicId, choice, onClose }: PlanChangeDialogProps) {
  const [accepted, setAccepted] = useState(false);
  const quote = useQuote(storePublicId, choice);
  const details = useBillingDetails(storePublicId);
  const { data: billing } = useStoreBilling(storePublicId);
  const buy = useBuyPlan(storePublicId);

  const close = () => {
    if (buy.isPending) return;
    setAccepted(false);
    buy.reset();
    onClose();
  };

  const confirm = () => {
    if (!choice) return;
    buy.mutate(choice, {
      onSuccess: (result) => {
        // A redirect leaves for EPS's page; nothing more to do here.
        if (result.status !== "paid") return;
        toast.success(`Done: ${result.invoice.planName} is paid from your wallet`);
        close();
      },
      onError: toastMutationError,
    });
  };

  // A quote shown again is asked for again: until then it may be out of date.
  const ready = quote.data && !quote.isFetching && !quote.isError ? quote.data : null;
  const amountDue = ready?.amountDue ?? 0;
  // Until the details have loaded, assume the form is needed: Pay waits.
  const needsDetails = amountDue > 0 && details.data?.saved !== true;
  // The browser is on its way to EPS's page.
  const redirecting = buy.data?.status === "redirect";

  let payLabel = "Pay";
  if (ready && amountDue > 0) payLabel = `Pay ${formatMoney(amountDue)}`;
  if (ready && amountDue === 0) payLabel = "Confirm, paid from wallet";
  if (buy.isPending || redirecting) payLabel = "Please wait...";

  return (
    <Dialog open={choice !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {ready ? titleOf(ready) : "Change plan"}
          </DialogTitle>
          <DialogDescription>
            {ready ? describe(ready) : "Working out the price..."}
          </DialogDescription>
        </DialogHeader>

        {quote.isFetching && <Skeleton className="h-32 rounded-xl" />}
        {quote.isError && (
          <Alert variant="destructive">
            <AlertDescription>{quote.error.message}</AlertDescription>
          </Alert>
        )}

        {ready && (
          <div className="space-y-5">
            <PlanDates quote={ready} current={billing?.subscription} />
            <AmountSummary {...ready} />
            {needsDetails ? (
              <div className="space-y-3">
                <p className="text-sm font-medium">First, who is paying?</p>
                <BillingDetailsForm storePublicId={storePublicId} submitLabel="Save and continue" />
              </div>
            ) : (
              <>
                <TermsCheckbox checked={accepted} onChange={setAccepted} />
                {amountDue > 0 && <EpsNote />}
              </>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={buy.isPending}>
            Cancel
          </Button>
          <Button
            onClick={confirm}
            disabled={!ready || needsDetails || !accepted || buy.isPending || redirecting}
          >
            {payLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const day = (value: string) => moment(value).format("D MMM YYYY");
const dayTime = (value: string) => moment(value).format("D MMM YYYY, h:mm A");

/**
 * When the new plan starts and ends, and what happens to the current one,
 * so nobody pays without knowing whether part of a month is lost.
 */
function PlanDates({ quote, current }: { quote: Quote; current?: StoreSubscriptionSummary }) {
  const renewal = quote.kind === "renewal";
  const replacesPaidPlan = current && !current.isFree && !renewal;
  const rows: [string, string][] = [
    ["Starts", renewal ? dayTime(quote.startsAt) : "When you pay"],
    ["Ends", dayTime(quote.endsAt)],
  ];

  return (
    <div className="rounded-lg border border-border p-3 text-sm space-y-2">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {renewal && current && (
        <p className="text-muted-foreground">
          Your current {current.billingCycle} period stays until {day(quote.startsAt)};
          the new one follows it, so no paid days are lost.
        </p>
      )}
      {replacesPaidPlan && (
        <p className="text-muted-foreground">
          Your {current.planName} ({current.billingCycle}) plan, paid until{" "}
          {day(current.cycleEndsAt)}, ends when you pay. The current month counts as
          used
          {quote.creditAmount > 0
            ? "; the months after it are credited below."
            : ", so the days left in it are not refunded."}
        </p>
      )}
    </div>
  );
}

function titleOf(quote: Quote): string {
  const plan = quote.price.plan.name;
  if (quote.kind === "renewal") return `Renew ${plan}`;
  if (quote.kind === "upgrade") return `Upgrade to ${plan}`;
  if (quote.kind === "downgrade") return `Change to ${plan}`;
  return `Get ${plan}`;
}

function describe(quote: Quote): string {
  const plan = `${quote.price.plan.name} (${quote.price.billingCycle}, ${BILLING_PERIODS[quote.price.billingCycle]})`;
  if (quote.kind === "renewal") return `${plan}, added after your current period.`;
  if (quote.kind === "new") return `${plan}, starting as soon as you pay.`;
  return `${plan}, replacing your current plan as soon as you pay. This price holds until ${day(quote.dueAt)}.`;
}
