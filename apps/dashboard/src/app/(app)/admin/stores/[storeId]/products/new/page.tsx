import { ProductCreateView } from "@/components/features/products/create/ProductCreateView";

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return (
    <div className="py-6">
      <ProductCreateView storeId={storeId} />
    </div>
  );
}
