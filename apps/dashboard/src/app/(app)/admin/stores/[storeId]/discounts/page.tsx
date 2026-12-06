import type { Metadata } from "next";
import { DiscountsView } from "@/components/features/discounts/DiscountsView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Discounts",
};

export default async function DiscountsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.DISCOUNTS_READ}>
        <DiscountsView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
