import type { Metadata } from "next";
import { ProductEditView } from "@/components/features/products/edit/ProductEditView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Product",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ storeId: string; productId: string }>;
}) {
  const { storeId: storePublicId, productId: productPublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.PRODUCTS_READ} edit={Permission.PRODUCTS_UPDATE}>
        <ProductEditView storePublicId={storePublicId} productPublicId={productPublicId} />
      </Access>
    </div>
  );
}
