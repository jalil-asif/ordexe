"use client";

import { useStore } from "@/hooks/use-stores";
import { useCustomer } from "@/hooks/use-customers";
import { AdminOrderForm } from "./AdminOrderForm";
import Link from "next/link";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useOrderLimit } from "@/hooks/use-billing";
import { ordersFullMessage } from "@/lib/subscription";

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

  // The banner above says so, with the way to upgrade.
  if (orders?.full) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center space-y-3">
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          {ordersFullMessage(orders.limit, orders.resetsOn)}
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/admin/stores/${storePublicId}/orders`}>Back to orders</Link>
        </Button>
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
  );
}
