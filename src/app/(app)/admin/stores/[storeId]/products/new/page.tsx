import type { Metadata } from "next";
import { ProductCreateView } from "@/components/features/products/create/ProductCreateView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Create Product (${storeId}) | Ordexe`,
    description:
      "Add a new product to your storefront catalog, set pricing, inventory, and variants.",
  };
}

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return (
    <div className="py-6">
      <ProductCreateView storeId={storeId} />
    </div>
  );
}
