import { DeliveryOptionsView } from "@/components/features/delivery-options/DeliveryOptionsView";

export default async function DeliveryOptionsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <DeliveryOptionsView storeId={storeId} />
    </div>
  );
}
