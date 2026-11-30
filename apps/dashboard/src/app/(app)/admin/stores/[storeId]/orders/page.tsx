import type { Metadata } from "next";
import React, { Suspense } from "react";
import { OrdersView } from "@/components/features/orders/OrdersView";

export const metadata: Metadata = {
  title: "Orders",
};

export default async function OrdersPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
            Loading orders...
          </div>
        }
      >
        <OrdersView storePublicId={storePublicId} />
      </Suspense>
    </div>
  );
}
