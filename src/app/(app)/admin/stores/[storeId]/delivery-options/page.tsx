import type { Metadata } from "next";
import { DeliveryOptionsView } from "@/components/features/delivery-options/DeliveryOptionsView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Delivery Options (${storeId}) | Ordexe`,
    description: "Manage your delivery and pickup options.",
  };
}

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
