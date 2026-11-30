import type { Metadata } from "next";
import { CustomerFormView } from "@/components/features/customers/form/CustomerFormView";

export const metadata: Metadata = {
  title: "New customer",
};

export default async function NewCustomerPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <CustomerFormView storePublicId={storePublicId} />
    </div>
  );
}
