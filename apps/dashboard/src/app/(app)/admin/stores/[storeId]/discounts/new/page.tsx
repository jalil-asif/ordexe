import type { Metadata } from "next";
import { DiscountFormView } from "@/components/features/discounts/form/DiscountFormView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "New discount",
};

export default async function NewDiscountPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.DISCOUNTS_CREATE}>
        <DiscountFormView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
