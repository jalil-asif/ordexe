import type { Metadata } from "next";
import { StoreHeader } from "@/components/features/dashboard/StoreHeader";
import { StatsOverview } from "@/components/features/dashboard/StatsOverview";
import { RecentOrdersWidget } from "@/components/features/dashboard/RecentOrdersWidget";
import { QuickShortcutsWidget } from "@/components/features/dashboard/QuickShortcutsWidget";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Store Dashboard (${storeId}) | Ordexe`,
    description: "Store analytics, orders overview, and shortcuts.",
  };
}

export default async function StoreDetailPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="space-y-8 py-6">
      {/* Store Header Section */}
      <StoreHeader storeId={storeId} />

      {/* KPI Metrics Overview */}
      <StatsOverview storeId={storeId} />

      {/* Main Grid: Orders & Shortcuts */}
      <div className="grid gap-6 md:grid-cols-3">
        <RecentOrdersWidget storeId={storeId} />
        <QuickShortcutsWidget storeId={storeId} />
      </div>
    </div>
  );
}
