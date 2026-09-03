import { OrderSummaryView } from "@/components/features/orders/summary/OrderSummaryView";

export const metadata = {
  title: "Order Summary",
};

export default async function OrderSummaryPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <OrderSummaryView storeId={storeId} />
    </div>
  );
}
