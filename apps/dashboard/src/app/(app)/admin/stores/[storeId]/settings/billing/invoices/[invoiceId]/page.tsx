import type { Metadata } from "next";
import { StoreInvoiceView } from "@/components/features/billing/StoreInvoiceView";

export const metadata: Metadata = {
  title: "Invoice | Ordexe",
};

export default async function StoreInvoicePage({
  params,
}: {
  params: Promise<{ storeId: string; invoiceId: string }>;
}) {
  const { storeId, invoiceId } = await params;
  return (
    <div className="flex-1 mt-6">
      <StoreInvoiceView storePublicId={storeId} invoicePublicId={invoiceId} />
    </div>
  );
}
