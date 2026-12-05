"use client";

import { useStore } from "@/hooks/use-stores";
import { useOrder } from "@/hooks/use-orders";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import { AdminOrderForm } from "./AdminOrderForm";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { LockedOrderCard } from "../LockedOrderCard";

interface AdminOrderEditWrapperProps {
  storePublicId: string;
  orderPublicId: string;
}

export function AdminOrderEditWrapper({ storePublicId, orderPublicId }: AdminOrderEditWrapperProps) {
  const { store, isLoading: storeLoading, isError: storeError } = useStore(storePublicId);
  const { data: order, isLoading: orderLoading, isError: orderError, error } = useOrder(storePublicId, orderPublicId);
  const notFound = useRedirectWhenMissing(error, `/admin/stores/${storePublicId}/orders`, "Order");

  if (storeLoading || orderLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (notFound) return null;

  if (storeError || !store || orderError || !order) {
    return (
      <div className="p-6 text-destructive text-center font-medium mt-10">
        Failed to load order data. Please try again.
      </div>
    );
  }

  if (order.locked) return <LockedOrderCard storePublicId={storePublicId} />;

  return (
    <AdminOrderForm storePublicId={storePublicId} storeSlug={store.slug} initialOrder={order} />
  );
}
