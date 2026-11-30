import type { Metadata } from "next";
import { CategoryFormView } from "@/components/features/categories/form/CategoryFormView";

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
      <CategoryFormView storePublicId={storePublicId} />
    </div>
  );
}
