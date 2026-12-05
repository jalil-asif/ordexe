"use client";

import { useStore } from "@/hooks/use-stores";
import { useCustomer } from "@/hooks/use-customers";
import { AdminOrderForm } from "./AdminOrderForm";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useOrderLimit } from "@/hooks/use-billing";

interface AdminOrderCreationWrapperProps {
  storePublicId: string;
  /** Start the form with this customer's details filled in. */
  customerPublicId?: string;
}

export function AdminOrderCreationWrapper({
  storePublicId,
  customerPublicId,
}: AdminOrderCreationWrapperProps) {
  const { store, isLoading, isError } = useStore(storePublicId);
  const orders = useOrderLimit(storePublicId);
  const { data: customer, isLoading: isCustomerLoading } = useCustomer(
    storePublicId,
    customerPublicId ?? "",
  );

  // The form reads its starting values once, so wait for the customer too.
  if (isLoading || (customerPublicId && isCustomerLoading)) {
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
    <div className="space-y-6">
      {orders && orders.current >= orders.limit && (
        <Alert variant="warning">
          <AlertTitle>This order will be locked</AlertTitle>
          <AlertDescription>
            Your plan&apos;s {orders.limit} orders for this period are used. The order is saved, but
            you can&apos;t open it until you upgrade.
          </AlertDescription>
        </Alert>
      )}
      <AdminOrderForm
        storePublicId={storePublicId}
        storeSlug={store.slug}
        prefillCustomer={
          customer
            ? {
                customerName: customer.name,
                customerPhone: customer.phone ?? "",
                customerEmail: customer.email ?? "",
                customerAddress: customer.deliveryAddress ?? "",
              }
            : undefined
        }
      />
    </div>
  );
}
