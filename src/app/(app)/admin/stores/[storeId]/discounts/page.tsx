import type { Metadata } from "next";
import { DiscountsView } from "@/components/features/discounts/DiscountsView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Discounts (${storeId}) | Ordexe`,
    description: "Manage your storefront discount codes, automatic order value promotions, and free delivery offers.",
  };
}

export default async function DiscountsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <DiscountsView storeId={storeId} />
    </div>
  );
}
