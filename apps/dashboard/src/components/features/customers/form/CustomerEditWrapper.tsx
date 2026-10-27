"use client";

import { useCustomer } from "@/hooks/use-customers";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { CustomerFormView } from "./CustomerFormView";

interface CustomerEditWrapperProps {
  storeId: string;
  customerId: string;
}

/** Loads the customer, then shows the form in edit mode. */
export function CustomerEditWrapper({
  storeId,
  customerId,
}: CustomerEditWrapperProps) {
  const { data: customer, isLoading, isError } = useCustomer(storeId, customerId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48 rounded-lg" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !customer) {
    return (
      <div className="p-12 text-center text-sm font-medium text-destructive">
        Failed to load customer.
      </div>
    );
  }

  return <CustomerFormView storeId={storeId} initialData={customer} />;
}
