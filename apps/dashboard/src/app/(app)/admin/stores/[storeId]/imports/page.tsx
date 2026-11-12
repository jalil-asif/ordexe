import { CsvHistoryView } from "@/components/features/csv/CsvHistoryView";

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
