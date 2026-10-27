import { CategoriesView } from "@/components/features/categories/CategoriesView";

export default async function ProductCategoriesPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <CategoriesView storeId={storeId} />
    </div>
  );
}
