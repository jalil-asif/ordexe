import type { Metadata } from "next";
import { CategoryEditView } from "@/components/features/categories/form/CategoryEditView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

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
      <Access read={Permission.CATEGORIES_READ} edit={Permission.CATEGORIES_UPDATE}>
        <CategoryEditView storePublicId={storePublicId} categoryPublicId={categoryPublicId} />
      </Access>
    </div>
  );
}
