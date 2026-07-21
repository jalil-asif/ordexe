import { ProductEditView } from "@/components/features/products/edit/ProductEditView";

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
