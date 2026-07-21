import type { Metadata } from "next";
import { CustomerFormView } from "@/components/features/customers/form/CustomerFormView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Create Customer (${storeId}) | Ordexe`,
    description: "Create a new customer profile.",
  };
}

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
