import type { Metadata } from "next";
import { DiscountFormView } from "@/components/features/discounts/form/DiscountFormView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Create Discount (${storeId}) | Ordexe`,
    description: "Create a new discount code, automatic order value promotion, or free delivery offer.",
  };
}

export default async function NewDiscountPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <DiscountFormView storeId={storeId} />
    </div>
  );
}
