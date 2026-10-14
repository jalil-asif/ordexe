import type { Metadata } from "next";
import { Suspense } from "react";
import { BillingCheckoutView } from "@/components/features/billing/BillingCheckoutView";

export const metadata: Metadata = {
  title: "Upgrade plan | Ordexe",
  description: "Upgrade your store plan with bKash or Nagad",
};

export default async function BillingUpgradePage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="flex-1 space-y-4 mt-6">
      {/* Reads ?plan=&cycle= deep links */}
      <Suspense>
        <BillingCheckoutView storeId={storeId} />
      </Suspense>
    </div>
  );
}
