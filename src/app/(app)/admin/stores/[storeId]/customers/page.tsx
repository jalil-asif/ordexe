import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CustomersView } from "@/components/features/customers/CustomersView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Customers (${storeId}) | Ordexe`,
    description: "Manage your storefront customers.",
  };
}

export default async function CustomersPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
            Loading customers...
          </div>
        }
      >
        <CustomersView storeId={storeId} />
      </Suspense>
    </div>
  );
}
