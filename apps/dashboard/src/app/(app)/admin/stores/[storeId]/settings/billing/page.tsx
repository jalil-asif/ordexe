import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { BillingView } from "@/components/features/billing/BillingView";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Billing",
  description: "Your plan and usage",
};

export default async function BillingPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="flex-1 space-y-4 mt-6">
      <Access read={Permission.BILLING_READ}>
        <BillingView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
