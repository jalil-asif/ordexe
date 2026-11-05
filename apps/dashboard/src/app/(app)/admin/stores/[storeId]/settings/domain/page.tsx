import type { Metadata } from "next";
import { DomainSettingsView } from "@/components/features/domains/DomainSettingsView";

export const metadata: Metadata = {
  title: "Domain | Ordexe",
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
      <DomainSettingsView storePublicId={storePublicId} />
    </div>
  );
}
