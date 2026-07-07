import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProductsView } from "@/components/features/products/ProductsView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Products (${storeId}) | Ordexe`,
    description: "Manage your storefront products, inventory, pricing, and visibility.",
  };
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
            Loading products...
          </div>
        }
      >
        <ProductsView storeId={storeId} />
      </Suspense>
    </div>
  );
}

