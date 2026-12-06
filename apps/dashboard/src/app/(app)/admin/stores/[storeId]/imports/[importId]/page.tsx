import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { CsvImportView } from "@/components/features/csv/CsvImportView";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Import",
};

export default async function CsvImportPage({
  params,
}: {
  params: Promise<{ storeId: string; importId: string }>;
}) {
  const { storeId: storePublicId, importId } = await params;
  return (
    <div className="py-6">
      <Access read={Permission.CSV_IMPORT}>
        <CsvImportView storePublicId={storePublicId} importId={importId} />
      </Access>
    </div>
  );
}
