"use client";

import { use } from "react";
import { InvoiceView } from "@ordexe/commerce/invoice/InvoiceView";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { usePublicOrder } from "@ordexe/shared/storefront-api/hooks";

export default function PublicInvoicePage({
  params,
}: {
  /** orderId is the order's publicId. */
  params: Promise<{ storeSlug: string; orderId: string }>;
}) {
  const sp = useStorefrontPath();
  const { storeSlug, orderId } = use(params);
  const { data: order, isLoading, isError } = usePublicOrder(storeSlug, orderId);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-slate-500 animate-pulse">
        Loading invoice...
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="p-12 text-center text-sm font-medium text-red-500">
        Failed to load invoice.
      </div>
    );
  }

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <InvoiceView order={order} backHref={sp()} />
    </div>
  );
}
