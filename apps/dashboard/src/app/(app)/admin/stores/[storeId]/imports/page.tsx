import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { CsvHistoryView } from "@/components/features/csv/CsvHistoryView";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Imports & exports",
};

export default async function CsvHistoryPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;
  return (
    <div className="py-6">
      <Access read={Permission.CSV_IMPORT}>
        <CsvHistoryView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
