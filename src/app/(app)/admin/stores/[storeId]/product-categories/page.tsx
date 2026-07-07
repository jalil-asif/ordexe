import type { Metadata } from "next";
import { CategoriesView } from "@/components/features/categories/CategoriesView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Product Categories (${storeId}) | Ordexe`,
    description: "Manage your storefront product categories, sorting order, and visibility.",
  };
}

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
