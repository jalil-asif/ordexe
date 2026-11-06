import { DiscountFormView } from "@/components/features/discounts/form/DiscountFormView";

export default async function NewDiscountPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <DiscountFormView storePublicId={storePublicId} />
    </div>
  );
}
