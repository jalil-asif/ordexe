"use client";

import { useStore } from "@/hooks/use-stores";
import { useOrder } from "@/hooks/use-orders";
import { CheckoutClient } from "@/components/features/storefront/checkout/CheckoutClient";
import { StorefrontBaseProvider } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminOrderEditWrapperProps {
  storeId: string;
  orderId: string;
}

export function AdminOrderEditWrapper({ storeId, orderId }: AdminOrderEditWrapperProps) {
  const { store, isLoading: storeLoading, isError: storeError } = useStore(storeId);
  const { data: order, isLoading: orderLoading, isError: orderError } = useOrder(storeId, orderId);

  if (storeLoading || orderLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (storeError || !store || orderError || !order) {
    return (
      <div className="p-6 text-destructive text-center font-medium mt-10">
        Failed to load order data. Please try again.
      </div>
    );
  }

  // The form shares the storefront's components, which build store links;
  // on the dashboard those point at the store's path on the app host.
  return (
    <StorefrontBaseProvider
      value={{ mode: "path", slug: store.slug, host: null, canonicalHost: null }}
    >
      <CheckoutClient
        storeSlug={store.slug}
        isAdminMode={true}
        adminStoreId={storeId}
        initialOrder={order}
      />
    </StorefrontBaseProvider>
  );
}
