import { AdminOrderCreationWrapper } from "@/components/features/orders/form/AdminOrderCreationWrapper";

export default async function NewOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ storeId: string }>;
  searchParams: Promise<{ customerId?: string }>;
}) {
  const { storeId } = await params;
  // From a customer's page: the form starts with their details filled in.
  const { customerId } = await searchParams;

  return (
    <div className="py-6">
      <AdminOrderCreationWrapper storeId={storeId} customerId={customerId} />
    </div>
  );
}
