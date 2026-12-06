import type { Metadata } from "next";
import { CustomerEditWrapper } from "@/components/features/customers/form/CustomerEditWrapper";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Edit customer",
};

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ storeId: string; customerId: string }>;
}) {
  const { storeId: storePublicId, customerId: customerPublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.CUSTOMERS_READ} edit={Permission.CUSTOMERS_UPDATE}>
        <CustomerEditWrapper storePublicId={storePublicId} customerPublicId={customerPublicId} />
      </Access>
    </div>
  );
}
