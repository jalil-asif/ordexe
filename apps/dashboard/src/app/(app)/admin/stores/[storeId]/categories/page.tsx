import type { Metadata } from "next";
import { CategoriesView } from "@/components/features/categories/CategoriesView";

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
      <CategoriesView storePublicId={storePublicId} />
    </div>
  );
}
