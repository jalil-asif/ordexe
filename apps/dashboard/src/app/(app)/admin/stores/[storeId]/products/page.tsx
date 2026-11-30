import type { Metadata } from "next";
import React, { Suspense } from "react";
import { ProductsView } from "@/components/features/products/ProductsView";

export const metadata: Metadata = {
  title: "Products",
};

export default async function ProductsPage({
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
            Loading products...
          </div>
        }
      >
        <ProductsView storePublicId={storePublicId} />
      </Suspense>
    </div>
  );
}

