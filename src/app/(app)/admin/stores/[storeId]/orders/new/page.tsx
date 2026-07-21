import { AdminOrderCreationWrapper } from "@/components/features/orders/form/AdminOrderCreationWrapper";

export default async function NewOrderPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <AdminOrderCreationWrapper storeId={storeId} />
    </div>
  );
}
