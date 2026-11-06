import { ProductEditView } from "@/components/features/products/edit/ProductEditView";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ storeId: string; productId: string }>;
}) {
  const { storeId: storePublicId, productId: productPublicId } = await params;

  return (
    <div className="py-6">
      <ProductEditView storePublicId={storePublicId} productPublicId={productPublicId} />
    </div>
  );
}
