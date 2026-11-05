import { DiscountsView } from "@/components/features/discounts/DiscountsView";

export default async function DiscountsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <DiscountsView storePublicId={storePublicId} />
    </div>
  );
}
