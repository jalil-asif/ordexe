import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { DomainSettingsView } from "@/components/features/domains/DomainSettingsView";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Domain",
  description: "Your store address and custom domain",
};

export default async function DomainSettingsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="flex-1 space-y-4 mt-6">
      <Access read={Permission.STORES_UPDATE}>
        <DomainSettingsView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
