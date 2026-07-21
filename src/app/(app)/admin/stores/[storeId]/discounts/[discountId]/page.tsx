import { DiscountEditView } from "@/components/features/discounts/form/DiscountEditView";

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
