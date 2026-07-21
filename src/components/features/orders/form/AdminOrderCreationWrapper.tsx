"use client";

import { useStore } from "@/hooks/use-stores";
import { CheckoutClient } from "@/components/features/storefront/checkout/CheckoutClient";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminOrderCreationWrapperProps {
  storeId: string;
}

export function AdminOrderCreationWrapper({ storeId }: AdminOrderCreationWrapperProps) {
  const { store, isLoading, isError } = useStore(storeId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !store) {
    return (
      <div className="p-6 text-destructive text-center font-medium mt-10">
        Failed to load store data. Please try again.
      </div>
    );
  }

  return (
    <CheckoutClient
      storeSlug={store.slug}
      isAdminMode={true}
      adminStoreId={storeId}
    />
  );
}
