import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrderDetailView } from "@/components/features/orders/OrderDetailView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string; orderId: string }>;
}): Promise<Metadata> {
  const { orderId } = await params;
  return {
    title: `Order | Ordexe`,
    description: "Manage your storefront order details.",
  };
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ storeId: string; orderId: string }>;
}) {
  const { storeId, orderId } = await params;

  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
            Loading order details...
          </div>
        }
      >
        <OrderDetailView storeId={storeId} orderId={orderId} />
      </Suspense>
    </div>
  );
}
