import { OrderSummaryView } from "@/components/features/orders/summary/OrderSummaryView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata = {
  title: "Order Summary",
};

export default async function OrderSummaryPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.ORDERS_READ}>
        <OrderSummaryView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
