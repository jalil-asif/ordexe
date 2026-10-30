"use client";

import { AlertCircle, RefreshCwIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { useStoreBilling } from "@/hooks/use-billing";
import { STORE_ROLE } from "@/types/team";
import { ChangePlanCard } from "./ChangePlanCard";
import { CurrentPlanCard } from "./CurrentPlanCard";
import { EntitlementsCard } from "./EntitlementsCard";

export function BillingView({ storeId }: { storeId: string }) {
  return (
    <RoleGuard storeId={storeId} requiredRoles={[STORE_ROLE.ADMIN]}>
      <BillingContent storeId={storeId} />
    </RoleGuard>
  );
}

function BillingContent({ storeId }: { storeId: string }) {
  const { data: billing, isLoading, isError, refetch, isRefetching } =
    useStoreBilling(storeId);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your plan and usage.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 self-start sm:self-auto"
          onClick={() => refetch()}
          disabled={isRefetching}
        >
          <RefreshCwIcon className={`size-4 ${isRefetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-75 rounded-2xl" />
        </div>
      ) : isError || !billing ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Billing details could not be loaded</AlertTitle>
          <AlertDescription>Please refresh and try again.</AlertDescription>
        </Alert>
      ) : (
        <>
          <CurrentPlanCard subscription={billing.subscription} />
          <ChangePlanCard
            storeId={storeId}
            subscription={billing.subscription}
          />
          <EntitlementsCard
            entitlements={billing.entitlements}
            usage={billing.usage}
          />
        </>
      )}
    </div>
  );
}
