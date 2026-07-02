import type { Metadata } from "next";
import { DataTable } from "@/components/features/orders/payment/PaymentTable";
import { columns } from "@/components/features/orders/payment/Columns";

export const metadata: Metadata = {
  title: "Store Payments | Ordexe",
  description: "Manage storefront payment transactions and gateways.",
};

export default async function PaymentsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return (
    <div className="space-y-6 py-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Payment transactions for storefront <span className="font-mono text-xs font-semibold">{storeId}</span>.
        </p>
      </div>
      <DataTable columns={columns} data={[]} />
    </div>
  );
}
