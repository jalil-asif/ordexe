"use client";

import { useState } from "react";
import moment from "moment";
import { toast } from "sonner";
import { CalendarClock, Undo2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { useKeepPlan } from "@/hooks/use-billing";
import { useStoreAccess } from "@/hooks/use-store-access";
import { toastMutationError } from "@/lib/mutation-errors";
import { daysLeft, RENEWAL_DAYS } from "@/lib/subscription";
import type { PlanChoicePayload } from "@/services/billing.service";
import { SUBSCRIPTION_STATUS_COLORS, type StoreBilling } from "@/types/billing";
import { CancelPlanDialog } from "./CancelPlanDialog";
import { PlanChangeDialog } from "./PlanChangeDialog";

interface CurrentPlanCardProps {
  storePublicId: string;
  billing: StoreBilling;
  /** Plan changes wait while the store is scheduled for deletion. */
  locked: boolean;
}

const date = (value: string) => moment(value).format("D MMM YYYY");

export function CurrentPlanCard({ storePublicId, billing, locked }: CurrentPlanCardProps) {
  const { subscription } = billing;
  const [cancelling, setCancelling] = useState(false);
  const [renewal, setRenewal] = useState<PlanChoicePayload | null>(null);
  const keep = useKeepPlan(storePublicId);
  const { isOwner } = useStoreAccess(storePublicId);

  const rows: [string, string][] = subscription.isFree
    ? [["Price", "Free"]]
    : [
        ["Billing cycle", subscription.billingCycle === "yearly" ? "Yearly" : "Monthly"],
        ["Paid until", moment(subscription.cycleEndsAt).format("D MMM YYYY, h:mm A")],
      ];
  // A plan that is switched off ends with the paid time: nothing to cancel or renew.
  const canCancel =
    isOwner && !subscription.isFree && !subscription.cancelAt && !subscription.offSale && !locked;
  // When the renewal banner asks to pay: the plan's last days, not cancelled.
  const canRenew = canCancel && daysLeft(subscription.cycleEndsAt) <= RENEWAL_DAYS;

  let description = "Plans don't renew automatically: we email the renewal invoice 7 days before the end.";
  if (subscription.isFree) description = "Free forever.";
  else if (subscription.offSale) {
    description = "This plan is no longer sold: it ends with your paid time, then the store moves to Basic.";
  }

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-5 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">Current plan</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          </div>
          <Badge variant={SUBSCRIPTION_STATUS_COLORS[subscription.status]} className="capitalize">
            {subscription.status}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-3">
            <p className="text-2xl font-semibold tracking-tight">{subscription.planName}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
              {rows.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {canCancel && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setCancelling(true)}>
                Cancel plan
              </Button>
              {canRenew && (
                <Button
                  size="sm"
                  onClick={() =>
                    // Pays the open renewal invoice, or issues it if the billing run hasn't yet.
                    setRenewal({
                      planKey: subscription.planKey,
                      billingCycle: subscription.billingCycle,
                    })
                  }
                >
                  Renew plan
                </Button>
              )}
            </div>
          )}
        </div>

        {subscription.cancelAt && (
          <Alert className="mt-5">
            <CalendarClock />
            <AlertTitle>Ends on {date(subscription.cancelAt)}</AlertTitle>
            <AlertDescription>
              <p>
                Then your store moves to Basic. Choosing another plan below
                replaces the cancellation.
              </p>
              {isOwner && !subscription.offSale && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3 gap-2"
                  disabled={keep.isPending}
                  onClick={() =>
                    keep.mutate(undefined, {
                      onSuccess: () => toast.success(`You're keeping ${subscription.planName}`),
                      onError: toastMutationError,
                    })
                  }
                >
                  <Undo2 className="size-4" />
                  Keep my plan
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}

      </CardContent>

      <CancelPlanDialog
        storePublicId={storePublicId}
        planName={subscription.planName}
        open={cancelling}
        onClose={() => setCancelling(false)}
      />
      <PlanChangeDialog
        storePublicId={storePublicId}
        choice={renewal}
        onClose={() => setRenewal(null)}
      />
    </Card>
  );
}
