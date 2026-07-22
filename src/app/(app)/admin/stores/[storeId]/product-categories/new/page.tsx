import { CategoryFormView } from "@/components/features/categories/form/CategoryFormView";

export default async function NewProductCategoryPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <CategoryFormView storeId={storeId} />
    </div>
  );
}
