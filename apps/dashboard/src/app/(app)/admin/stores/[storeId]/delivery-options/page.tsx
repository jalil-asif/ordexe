import type { Metadata } from "next";
import { DeliveryOptionsView } from "@/components/features/delivery-options/DeliveryOptionsView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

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
      <Access read={Permission.DELIVERY_OPTIONS_READ}>
        <DeliveryOptionsView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
