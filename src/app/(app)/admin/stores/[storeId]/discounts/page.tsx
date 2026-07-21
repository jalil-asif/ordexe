import { DiscountsView } from "@/components/features/discounts/DiscountsView";

export default async function DiscountsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <DiscountsView storeId={storeId} />
    </div>
  );
}
