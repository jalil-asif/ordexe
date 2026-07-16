import type { Metadata } from "next";
import { CategoryFormView } from "@/components/features/categories/form/CategoryFormView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Create Product Category (${storeId}) | Ordexe`,
    description: "Create a new product category collection, customize banner asset, and assign items.",
  };
}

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
