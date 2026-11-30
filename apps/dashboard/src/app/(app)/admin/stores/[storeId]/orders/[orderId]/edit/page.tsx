import type { Metadata } from "next";
import { AdminOrderEditWrapper } from "@/components/features/orders/form/AdminOrderEditWrapper";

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
      <AdminOrderEditWrapper storePublicId={storePublicId} orderPublicId={orderPublicId} />
    </div>
  );
}
