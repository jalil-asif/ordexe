import type { Metadata } from "next";
import { BillingView } from "@/components/features/billing/BillingView";

export const metadata: Metadata = {
  title: "Billing | Ordexe",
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
      <BillingView storePublicId={storePublicId} />
    </div>
  );
}
