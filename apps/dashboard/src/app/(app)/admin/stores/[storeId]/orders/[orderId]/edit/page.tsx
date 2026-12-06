import type { Metadata } from "next";
import { AdminOrderEditWrapper } from "@/components/features/orders/form/AdminOrderEditWrapper";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Edit order",
};

export default async function EditOrderPage({
  params,
}: {
  params: Promise<{ storeId: string; orderId: string }>;
}) {
  const { storeId: storePublicId, orderId: orderPublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.ORDERS_UPDATE}>
        <AdminOrderEditWrapper storePublicId={storePublicId} orderPublicId={orderPublicId} />
      </Access>
    </div>
  );
}
