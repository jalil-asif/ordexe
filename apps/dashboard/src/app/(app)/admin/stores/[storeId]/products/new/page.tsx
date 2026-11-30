import type { Metadata } from "next";
import { ProductCreateView } from "@/components/features/products/create/ProductCreateView";

export const metadata: Metadata = {
  title: "New product",
};

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;
  return (
    <div className="py-6">
      <ProductCreateView storePublicId={storePublicId} />
    </div>
  );
}
