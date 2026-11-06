import { CustomerEditWrapper } from "@/components/features/customers/form/CustomerEditWrapper";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ storeId: string; customerId: string }>;
}) {
  const { storeId: storePublicId, customerId: customerPublicId } = await params;

  return (
    <div className="py-6">
      <CustomerEditWrapper storePublicId={storePublicId} customerPublicId={customerPublicId} />
    </div>
  );
}
