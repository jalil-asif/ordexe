import type { Metadata } from "next";
import React, { Suspense } from "react";
import { CustomerDetailView } from "@/components/features/customers/CustomerDetailView";

export const metadata: Metadata = {
  title: "Customer",
};

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ storeId: string; customerId: string }>;
}) {
  const { storeId: storePublicId, customerId: customerPublicId } = await params;

  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
            Loading customer details...
          </div>
        }
      >
        <CustomerDetailView storePublicId={storePublicId} customerPublicId={customerPublicId} />
      </Suspense>
    </div>
  );
}
