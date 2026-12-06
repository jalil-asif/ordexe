"use client";

import { Suspense, useState } from "react";
import moment from "moment";
import { AlertCircle, RefreshCwIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useRefreshBilling, useStoreBilling } from "@/hooks/use-billing";
import { useStore } from "@/hooks/use-stores";
import { useCan } from "@/hooks/use-permissions";
import { BillingDetailsCard } from "./BillingDetailsCard";
import { CancelPlanDialog } from "./CancelPlanDialog";
import { ChangePlanCard } from "./ChangePlanCard";
import { CurrentPlanCard } from "./CurrentPlanCard";
import { EntitlementsCard } from "./EntitlementsCard";
import { InvoicesCard } from "./InvoicesCard";
import { MoveToBasicDialog } from "./MoveToBasicDialog";
import { OpenInvoiceCard } from "./OpenInvoiceCard";
import { PaymentReturnNotice } from "./PaymentReturnNotice";
import { WalletCard } from "./WalletCard";
import { Permission } from "@/lib/permissions";

export function BillingView({ storePublicId }: { storePublicId: string }) {
  const { data: billing, isLoading, isRefetching } = useStoreBilling(storePublicId);
  const refresh = useRefreshBilling();
  const { store } = useStore(storePublicId);
  // Whoever may read billing sees it; only whoever may manage it (the owner) changes it.
  const canManageBilling = useCan(Permission.BILLING_MANAGE);
  // Leaving a paid plan: at the end of what was paid (cancel), or now with credit.
  const [dialog, setDialog] = useState<"cancel" | "move-to-basic" | null>(null);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your plan, payments and wallet.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 self-start sm:self-auto"
          onClick={() => refresh()}
          disabled={isRefetching}
        >
          <RefreshCwIcon className={`size-4 ${isRefetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* useSearchParams needs a Suspense boundary. */}
      <Suspense>
        <PaymentReturnNotice storePublicId={storePublicId} />
      </Suspense>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-75 rounded-2xl" />
        </div>
      ) : !billing ? (
        // Only with nothing to show: a failed refresh keeps the last data.
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Billing details could not be loaded</AlertTitle>
          <AlertDescription>Please refresh and try again.</AlertDescription>
        </Alert>
      ) : (
        <>
          <CurrentPlanCard
            storePublicId={storePublicId}
            billing={billing}
            locked={Boolean(store?.deleteAt)}
            onCancel={() => setDialog("cancel")}
          />
          {billing.openInvoice && (
            <OpenInvoiceCard storePublicId={storePublicId} invoice={billing.openInvoice} />
          )}
          <ChangePlanCard
            storePublicId={storePublicId}
            billing={billing}
            lockedReason={
              canManageBilling
                ? lockedReason(store?.deleteAt ?? null)
                : "Only the store owner can change the plan."
            }
            onMoveToBasic={() => setDialog("move-to-basic")}
          />
          <CancelPlanDialog
            storePublicId={storePublicId}
            planName={billing.subscription.planName}
            open={dialog === "cancel"}
            onClose={() => setDialog(null)}
            onMoveNow={() => setDialog("move-to-basic")}
          />
          <MoveToBasicDialog
            storePublicId={storePublicId}
            planName={billing.subscription.planName}
            endsAt={billing.subscription.cycleEndsAt}
            open={dialog === "move-to-basic"}
            onClose={() => setDialog(null)}
            // A plan already ending, or switched off, has no cancelling left to offer.
            onCancelInstead={
              billing.subscription.cancelAt || billing.subscription.offSale
                ? undefined
                : () => setDialog("cancel")
            }
          />
          <WalletCard storePublicId={storePublicId} />
          <InvoicesCard storePublicId={storePublicId} />
          <BillingDetailsCard storePublicId={storePublicId} />
          <EntitlementsCard entitlements={billing.entitlements} usage={billing.usage} />
        </>
      )}
    </div>
  );
}

/** Mirrors the API: only a scheduled deletion stops plan changes. */
function lockedReason(deleteAt: string | null): string | null {
  if (!deleteAt) return null;
  return `This store is scheduled for deletion on ${moment(deleteAt).format("D MMM YYYY")}. Undo the deletion in Settings to change your plan.`;
}
