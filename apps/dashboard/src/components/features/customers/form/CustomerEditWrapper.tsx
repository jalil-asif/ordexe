"use client";

import { useCustomer } from "@/hooks/use-customers";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { CustomerFormView } from "./CustomerFormView";

interface CustomerEditWrapperProps {
  storePublicId: string;
  customerPublicId: string;
}

/** Loads the customer, then shows the form in edit mode. */
export function CustomerEditWrapper({
  storePublicId,
  customerPublicId,
}: CustomerEditWrapperProps) {
  const { data: customer, isLoading, isError } = useCustomer(storePublicId, customerPublicId);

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

  return <CustomerFormView storePublicId={storePublicId} initialData={customer} />;
}
