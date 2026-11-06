import { CategoryFormView } from "@/components/features/categories/form/CategoryFormView";

export default async function NewProductCategoryPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <CategoryFormView storePublicId={storePublicId} />
    </div>
  );
}
