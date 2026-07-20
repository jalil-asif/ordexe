import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrdersView } from "@/components/features/orders/OrdersView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Orders (${storeId}) | Ordexe`,
    description: "Manage your storefront orders.",
  };
}

export default async function OrdersPage({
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
            Loading orders...
          </div>
        }
      >
        <OrdersView storeId={storeId} />
      </Suspense>
    </div>
  );
}
