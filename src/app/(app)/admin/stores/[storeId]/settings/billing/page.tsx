import type { Metadata } from "next";
import { BillingView } from "@/components/features/billing/BillingView";

export const metadata: Metadata = {
  title: "Billing | Ordexe",
  description: "Your plan, usage and payment history",
};

export default async function BillingPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="flex-1 space-y-4 mt-6">
      <BillingView storeId={storeId} />
    </div>
  );
}
