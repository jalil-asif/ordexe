import { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { SettingsManager } from "@/components/features/stores/settings/SettingsManager";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "General Settings",
  description: "Manage your store's general settings",
};

export default async function GeneralSettingsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const resolvedParams = await params;

  return (
    <div className="flex-1 space-y-4 mt-6">
      <Access read={Permission.STORES_UPDATE}>
        <SettingsManager storePublicId={resolvedParams.storeId} />
      </Access>
    </div>
  );
}
