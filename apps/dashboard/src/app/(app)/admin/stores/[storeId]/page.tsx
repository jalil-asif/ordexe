import type { Metadata } from "next";
import { StoreHeader } from "@/components/features/dashboard/StoreHeader";
import { StoreDashboard } from "@/components/features/dashboard/StoreDashboard";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function StoreDetailPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="space-y-6 py-6">
      <StoreHeader storePublicId={storePublicId} />
      <Access read={Permission.ORDERS_READ}>
        <StoreDashboard storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
