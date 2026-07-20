import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CustomerDetailView } from "@/components/features/customers/CustomerDetailView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string; customerId: string }>;
}): Promise<Metadata> {
  const { customerId } = await params;
  return {
    title: `Customer | Ordexe`,
    description: "Manage your storefront customer details.",
  };
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ storeId: string; customerId: string }>;
}) {
  const { storeId, customerId } = await params;

  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
            Loading customer details...
          </div>
        }
      >
        <CustomerDetailView storeId={storeId} customerId={customerId} />
      </Suspense>
    </div>
  );
}
