"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { useStoreBilling } from "@/hooks/use-billing";
import { parsePlanIntent } from "@/lib/subscription";
import { STORE_ROLE } from "@/types/team";
import { SubscriptionCheckout } from "./checkout/SubscriptionCheckout";

export function BillingCheckoutView({ storeId }: { storeId: string }) {
  return (
    <RoleGuard storeId={storeId} requiredRoles={[STORE_ROLE.ADMIN]}>
      <BillingCheckoutContent storeId={storeId} />
    </RoleGuard>
  );
}

function BillingCheckoutContent({ storeId }: { storeId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const intent = parsePlanIntent(searchParams);
  const billingHref = `/admin/stores/${storeId}/settings/billing`;
  const { data: billing, isLoading } = useStoreBilling(storeId);

  // Renewing keeps the current cycle preselected.
  const currentCycle = billing && !billing.subscription.isFree
    ? billing.subscription.billingCycle
    : undefined;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="space-y-3">
        <Button variant="ghost" size="sm" className="gap-2 -ml-2" asChild>
          <Link href={billingHref}>
            <ArrowLeft className="size-4" />
            Back to billing
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Upgrade your plan</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pay with bKash or Nagad. Your plan activates once we verify the payment.
          </p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : (
        <SubscriptionCheckout
          storeId={storeId}
          initialPlanKey={intent?.planKey}
          initialCycle={intent?.cycle ?? currentCycle}
          pendingRequest={billing?.pendingPaymentRequest}
          currentSubscription={billing?.subscription}
          onSubmitted={() => router.push(billingHref)}
          submittedFooter={
            <Button variant="outline" className="w-full" asChild>
              <Link href={billingHref}>Back to billing</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
