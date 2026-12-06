import type { Metadata } from "next";
import { CategoriesView } from "@/components/features/categories/CategoriesView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Categories",
};

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.CATEGORIES_READ}>
        <CategoriesView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
