import type { Metadata } from "next";
import React, { Suspense } from "react";
import { OrderDetailView } from "@/components/features/orders/OrderDetailView";

export const metadata: Metadata = {
  title: "Order",
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ storeId: string; orderId: string }>;
}) {
  const { storeId: storePublicId, orderId: orderPublicId } = await params;

  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
            Loading order details...
          </div>
        }
      >
        <OrderDetailView storePublicId={storePublicId} orderPublicId={orderPublicId} />
      </Suspense>
    </div>
  );
}
