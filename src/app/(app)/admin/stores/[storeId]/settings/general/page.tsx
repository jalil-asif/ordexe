import { Metadata } from "next";
import { SettingsManager } from "@/components/features/stores/settings/SettingsManager";

export const metadata: Metadata = {
  title: "General Settings | Ordexe",
  description: "Manage your store's general settings",
};

export default async function GeneralSettingsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const resolvedParams = await params;
  
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <SettingsManager storeId={resolvedParams.storeId} />
    </div>
  );
}
