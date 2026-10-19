"use client";

import { useStore } from "@/hooks/use-stores";
import { useCustomer } from "@/hooks/use-customers";
import { CheckoutClient } from "@/components/features/storefront/checkout/CheckoutClient";
import { StorefrontBaseProvider } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { lastDeliveryAddress } from "@/components/features/customers/customer-orders";

interface AdminOrderCreationWrapperProps {
  storeId: string;
  /** Start the form with this customer's details filled in. */
  customerId?: string;
}

export function AdminOrderCreationWrapper({
  storeId,
  customerId,
}: AdminOrderCreationWrapperProps) {
  const { store, isLoading, isError } = useStore(storeId);
  const { data: customer, isLoading: isCustomerLoading } = useCustomer(
    storeId,
    customerId ?? "",
  );

  // The form reads its starting values once, so wait for the customer too.
  if (isLoading || (customerId && isCustomerLoading)) {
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
        prefillCustomer={
          customer
            ? {
                customerName: customer.name,
                customerPhone: customer.phone ?? "",
                customerEmail: customer.email ?? "",
                customerAddress: lastDeliveryAddress(customer.orders) ?? "",
              }
            : undefined
        }
      />
    </StorefrontBaseProvider>
  );
}
