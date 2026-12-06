import type { Metadata } from "next";
import { ProductCreateView } from "@/components/features/products/create/ProductCreateView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "New product",
};

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;
  return (
    <div className="py-6">
      <Access read={Permission.PRODUCTS_CREATE}>
        <ProductCreateView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
