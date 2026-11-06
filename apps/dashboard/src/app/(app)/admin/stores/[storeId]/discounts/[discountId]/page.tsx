import { DiscountEditView } from "@/components/features/discounts/form/DiscountEditView";

export default async function EditDiscountPage({
  params,
}: {
  params: Promise<{ storeId: string; discountId: string }>;
}) {
  const { storeId: storePublicId, discountId: discountPublicId } = await params;

  return (
    <div className="py-6">
      <DiscountEditView storePublicId={storePublicId} discountPublicId={discountPublicId} />
    </div>
  );
}
