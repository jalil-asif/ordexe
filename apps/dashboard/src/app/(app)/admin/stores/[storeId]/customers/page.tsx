import type { Metadata } from "next";
import React, { Suspense } from "react";
import { CustomersView } from "@/components/features/customers/CustomersView";

export const metadata: Metadata = {
  title: "Customers",
};

export default async function CustomersPage({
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
            Loading customers...
          </div>
        }
      >
        <CustomersView storePublicId={storePublicId} />
      </Suspense>
    </div>
  );
}
