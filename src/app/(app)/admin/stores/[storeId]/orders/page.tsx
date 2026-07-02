import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store Orders | Ordexe",
  description: "Manage storefront incoming orders.",
};

export default async function OrdersPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return (
    <div className="space-y-6 py-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Viewing orders for storefront <span className="font-mono text-xs font-semibold">{storeId}</span>.
        </p>
      </div>
      <div className="rounded-xl border border-dashed border-border p-12 text-center bg-card/50">
        <p className="text-sm text-muted-foreground">No orders recorded for this storefront yet.</p>
      </div>
    </div>
  );
}
