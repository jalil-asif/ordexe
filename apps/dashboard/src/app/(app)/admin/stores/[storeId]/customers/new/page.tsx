import type { Metadata } from "next";
import { CustomerFormView } from "@/components/features/customers/form/CustomerFormView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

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
      <Access read={Permission.CUSTOMERS_CREATE}>
        <CustomerFormView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
