"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircleIcon, TagIcon } from "lucide-react";
import moment from "moment";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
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
import { ApiError } from "@ordexe/shared/lib/https";
import { getQuote } from "@/services/billing.service";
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
  const [code, setCode] = useState("");
  // The quote the typed code gave, and the code it was for.
  const [applied, setApplied] = useState<{ code: string; quote: Quote } | null>(null);
  const quote = useQuote(storePublicId, choice);
  const applyCode = useMutation({
    mutationFn: (typed: string) => getQuote(storePublicId, { ...choice!, code: typed }),
  });
  const details = useBillingDetails(storePublicId);
  const { data: billing } = useStoreBilling(storePublicId);
  const buy = useBuyPlan(storePublicId);

  const close = () => {
    if (buy.isPending) return;
    setAccepted(false);
    setCode("");
    setApplied(null);
    applyCode.reset();
    buy.reset();
    onClose();
  };

  // Asks the API what the code would do. The callbacks are passed to mutate(),
  // so an answer that arrives after the dialog was closed is dropped.
  const apply = () => {
    const typed = code.trim().toUpperCase();
    if (!typed) return;
    applyCode.mutate(typed, {
      onSuccess: (result) => {
        // The API takes the biggest offer: the code can be valid and not used.
        if (result.discountCode !== typed) {
          toast.info(`${typed} is valid, but a better offer already applies`);
          return;
        }
        setApplied({ code: typed, quote: result });
        setCode("");
        toast.success("Promo code applied!");
      },
      onError: toastMutationError,
    });
  };

  const confirm = () => {
    if (!choice) return;
    buy.mutate(applied ? { ...choice, code: applied.code } : choice, {
      onSuccess: (result) => {
        // A redirect leaves for EPS's page; nothing more to do here.
        if (result.status !== "paid") return;
        const { planName, walletAmount } = result.invoice;
        toast.success(
          Number(walletAmount) > 0
            ? `Done: ${planName} is paid from your wallet`
            : `Done: ${planName} is active`,
        );
        close();
      },
      onError: (error) => {
        // A code that stopped working (ended, used up): back to the price without it.
        if (error instanceof ApiError && error.fields?.code) setApplied(null);
        toastMutationError(error);
      },
    });
  };

  // A quote shown again is asked for again: until then it may be out of date.
  const base = quote.data && !quote.isFetching && !quote.isError ? quote.data : null;
  const ready = base && (applied?.quote ?? base);
  const amountDue = ready?.amountDue ?? 0;
  // Until the details have loaded, assume the form is needed: Pay waits.
  const needsDetails = amountDue > 0 && details.data?.saved !== true;
  // The browser is on its way to EPS's page.
  const redirecting = buy.data?.status === "redirect";

  let payLabel = "Pay";
  if (ready && amountDue > 0) payLabel = `Pay ${formatMoney(amountDue)}`;
  if (ready && amountDue === 0) {
    payLabel = ready.walletAmount > 0 ? "Confirm, paid from wallet" : "Confirm, nothing to pay";
  }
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
            <div>
              <Label htmlFor="promo-code" className="mb-2">
                <TagIcon className="size-4 text-primary" />
                Have a promo code?
              </Label>
              {applied ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <CheckCircleIcon className="size-5 shrink-0" />
                    <span>
                      {applied.code} applied! (-{formatMoney(applied.quote.discountAmount)})
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setApplied(null)}
                    disabled={buy.isPending || redirecting}
                    className="text-xs hover:bg-transparent text-destructive font-semibold"
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <form
                  className="flex items-center gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    apply();
                  }}
                >
                  <Input
                    id="promo-code"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="Enter promo code..."
                    maxLength={40}
                    disabled={buy.isPending || redirecting}
                    className="uppercase font-mono text-sm flex-1 bg-background"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={!code.trim() || applyCode.isPending || buy.isPending || redirecting}
                  >
                    {applyCode.isPending ? "Checking..." : "Apply"}
                  </Button>
                </form>
              )}
            </div>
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
            disabled={!ready || needsDetails || !accepted || buy.isPending || redirecting || applyCode.isPending}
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
  const months = quote.cycles > 1 ? ` Paid for ${quote.cycles} months at once.` : "";
  if (quote.kind === "renewal") return `${plan}, added after your current period.${months}`;
  if (quote.kind === "new") return `${plan}, starting as soon as you pay.${months}`;
  return `${plan}, replacing your current plan as soon as you pay. This price holds until ${day(quote.dueAt)}.${months}`;
}
