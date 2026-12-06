import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { StoreInvoiceView } from "@/components/features/billing/StoreInvoiceView";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Invoice",
};

export default async function StoreInvoicePage({
  params,
}: {
  params: Promise<{ storeId: string; invoiceId: string }>;
}) {
  const { storeId, invoiceId } = await params;
  return (
    <div className="flex-1 mt-6">
      <Access read={Permission.BILLING_READ}>
        <StoreInvoiceView storePublicId={storeId} invoicePublicId={invoiceId} />
      </Access>
    </div>
  );
}
