import type { Metadata } from "next";
import { CategoryEditView } from "@/components/features/categories/form/CategoryEditView";

export const metadata: Metadata = {
  title: "Edit category",
};

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ storeId: string; categoryId: string }>;
}) {
  const { storeId: storePublicId, categoryId: categoryPublicId } = await params;

  return (
    <div className="py-6">
      <CategoryEditView storePublicId={storePublicId} categoryPublicId={categoryPublicId} />
    </div>
  );
}
