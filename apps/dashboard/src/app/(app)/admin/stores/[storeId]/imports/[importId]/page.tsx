import type { Metadata } from "next";
import { CsvImportView } from "@/components/features/csv/CsvImportView";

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
      <CsvImportView storePublicId={storePublicId} importId={importId} />
    </div>
  );
}
