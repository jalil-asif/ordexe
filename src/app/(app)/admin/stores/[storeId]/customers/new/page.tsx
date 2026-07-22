import { CustomerFormView } from "@/components/features/customers/form/CustomerFormView";

export default async function NewCustomerPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <CustomerFormView storeId={storeId} />
    </div>
  );
}
