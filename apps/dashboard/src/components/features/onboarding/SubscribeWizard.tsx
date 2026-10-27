"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { SubscriptionCheckout } from "@/components/features/billing/checkout/SubscriptionCheckout";
import { useStores } from "@/hooks/use-stores";
import { useStoreBilling } from "@/hooks/use-billing";
import { useOnboardingStore } from "@/store/use-onboarding-store";
import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingFooter } from "./OnboardingFooter";

/** Onboarding step 3: stay on Basic or pay for Business via bKash / Nagad. */
export function SubscribeWizard() {
  const router = useRouter();
  const { createdStoreId, planIntent, reset } = useOnboardingStore();
  const { stores, isLoading: isLoadingStores } = useStores();

  // Fall back to the newest store if onboarding state was lost (e.g. new tab).
  const newestStoreId = [...stores].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )[0]?.id;
  const storeId = createdStoreId ?? newestStoreId;

  const { data: billing, isLoading: isLoadingBilling } =
    useStoreBilling(storeId);

  useEffect(() => {
    if (!isLoadingStores && !storeId) {
      router.replace("/onboarding/store");
    }
  }, [isLoadingStores, storeId, router]);

  const dashboardHref = storeId ? `/admin/stores/${storeId}` : "/admin/stores";

  const finish = () => {
    reset();
    router.push(dashboardHref);
  };

  const handleChooseBasic = () => {
    toast.success("You're on the Basic plan", {
      description: "You can upgrade anytime from Settings → Billing.",
    });
    finish();
  };

  const isLoading = !storeId || isLoadingBilling;

  return (
    <div className="min-h-screen bg-subtle dark:bg-background flex flex-col font-sans relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-75 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-75 h-75 bg-chart-2/10 rounded-full blur-3xl pointer-events-none" />

      <OnboardingNavbar step={3} totalSteps={3} stepTitle="Choose your plan" />

      <main className="flex-1 flex flex-col items-center p-4 sm:p-6 md:p-10 z-10">
        <div className="w-full max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-heading font-medium tracking-tight text-foreground">
              Choose your plan
            </h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Start free on Basic, or unlock unlimited orders, card payments
              and your own domain with Business.
            </p>
          </div>

          {isLoading || !storeId ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-64 mx-auto rounded-full" />
              <Skeleton className="h-96 w-full rounded-2xl" />
            </div>
          ) : (
            <SubscriptionCheckout
              storeId={storeId}
              initialPlanKey={planIntent?.planKey}
              initialCycle={planIntent?.cycle}
              pendingRequest={billing?.pendingPaymentRequest}
              onChooseBasic={handleChooseBasic}
              submittedFooter={
                <Button asChild className="w-full gap-2" onClick={() => reset()}>
                  <Link href={dashboardHref}>
                    Go to dashboard
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              }
            />
          )}

          {!isLoading && !billing?.pendingPaymentRequest && (
            <div className="text-center">
              <Button type="button" variant="ghost" size="sm" onClick={finish}>
                Skip for now
              </Button>
            </div>
          )}
        </div>
      </main>

      <OnboardingFooter />
    </div>
  );
}
