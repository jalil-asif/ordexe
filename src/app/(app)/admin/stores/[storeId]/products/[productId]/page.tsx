import type { Metadata } from "next";
import { ProductEditView } from "@/components/features/products/edit/ProductEditView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string; productId: string }>;
}): Promise<Metadata> {
  const { productId } = await params;
  return {
    title: `Edit Product (${productId}) | Ordexe`,
    description:
      "Edit storefront product details, pricing, media, inventory, and variants.",
  };
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ storeId: string; productId: string }>;
}) {
  const { storeId, productId } = await params;

  return (
    <div className="py-6">
      <ProductEditView storeId={storeId} productId={productId} />
    </div>
  );
}
