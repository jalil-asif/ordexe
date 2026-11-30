import type { Metadata } from "next";
import { CsvHistoryView } from "@/components/features/csv/CsvHistoryView";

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
      <CsvHistoryView storePublicId={storePublicId} />
    </div>
  );
}
