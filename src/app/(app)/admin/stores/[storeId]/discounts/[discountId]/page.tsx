import type { Metadata } from "next";
import { DiscountEditView } from "@/components/features/discounts/form/DiscountEditView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string; discountId: string }>;
}): Promise<Metadata> {
  const { discountId } = await params;
  return {
    title: `Edit Discount (${discountId}) | Ordexe`,
    description: "Update discount promotion rules, eligibility, usage limits, and validity period.",
  };
}

export default async function EditDiscountPage({
  params,
}: {
  params: Promise<{ storeId: string; discountId: string }>;
}) {
  const { storeId, discountId } = await params;

  return (
    <div className="py-6">
      <DiscountEditView storeId={storeId} discountId={discountId} />
    </div>
  );
}
