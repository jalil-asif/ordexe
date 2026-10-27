import { CategoryEditView } from "@/components/features/categories/form/CategoryEditView";

export default async function EditProductCategoryPage({
  params,
}: {
  params: Promise<{ storeId: string; categoryId: string }>;
}) {
  const { storeId, categoryId } = await params;

  return (
    <div className="py-6">
      <CategoryEditView storeId={storeId} categoryId={categoryId} />
    </div>
  );
}
