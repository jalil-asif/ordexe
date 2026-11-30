import type { Metadata } from "next";
import { AdminOrderCreationWrapper } from "@/components/features/orders/form/AdminOrderCreationWrapper";

export const metadata: Metadata = {
  title: "New order",
};

export default async function NewOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ storeId: string }>;
  searchParams: Promise<{ customerId?: string }>;
}) {
  const { storeId: storePublicId } = await params;
  // From a customer's page: the form starts with their details filled in.
  // ?customerId= carries the customer's publicId.
  const { customerId: customerPublicId } = await searchParams;

  return (
    <div className="py-6">
      <AdminOrderCreationWrapper storePublicId={storePublicId} customerPublicId={customerPublicId} />
    </div>
  );
}
