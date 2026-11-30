import type { Metadata } from "next";
import { DeliveryOptionsView } from "@/components/features/delivery-options/DeliveryOptionsView";

export const metadata: Metadata = {
  title: "Delivery options",
};

export default async function DeliveryOptionsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <DeliveryOptionsView storePublicId={storePublicId} />
    </div>
  );
}
