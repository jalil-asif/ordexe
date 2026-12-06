import type { Metadata } from "next";
import { CategoryFormView } from "@/components/features/categories/form/CategoryFormView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "New category",
};

export default async function NewCategoryPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.CATEGORIES_CREATE}>
        <CategoryFormView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
