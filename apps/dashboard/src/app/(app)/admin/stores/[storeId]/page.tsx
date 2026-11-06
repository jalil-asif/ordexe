import { StoreHeader } from "@/components/features/dashboard/StoreHeader";
import { StoreDashboard } from "@/components/features/dashboard/StoreDashboard";

export default async function StoreDetailPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="space-y-6 py-6">
      <StoreHeader storePublicId={storePublicId} />
      <StoreDashboard storePublicId={storePublicId} />
    </div>
  );
}
