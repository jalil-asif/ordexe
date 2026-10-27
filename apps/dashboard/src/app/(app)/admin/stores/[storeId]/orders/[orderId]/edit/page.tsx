import { AdminOrderEditWrapper } from "@/components/features/orders/form/AdminOrderEditWrapper";

export default async function EditOrderPage({
  params,
}: {
  params: Promise<{ storeId: string; orderId: string }>;
}) {
  const { storeId, orderId } = await params;

  return (
    <div className="py-6">
      <AdminOrderEditWrapper storeId={storeId} orderId={orderId} />
    </div>
  );
}
