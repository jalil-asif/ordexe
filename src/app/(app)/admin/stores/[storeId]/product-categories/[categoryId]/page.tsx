import type { Metadata } from "next";
import { CategoryEditView } from "@/components/features/categories/form/CategoryEditView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string; categoryId: string }>;
}): Promise<Metadata> {
  const { categoryId } = await params;
  return {
    title: `Edit Product Category (${categoryId}) | Ordexe`,
    description: "Update product category details, banner asset, and catalog item assignments.",
  };
}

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
