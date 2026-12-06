import type { Metadata } from "next";
import { DiscountEditView } from "@/components/features/discounts/form/DiscountEditView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Discount",
};

export default async function EditDiscountPage({
  params,
}: {
  params: Promise<{ storeId: string; discountId: string }>;
}) {
  const { storeId: storePublicId, discountId: discountPublicId } = await params;

  return (
    <div className="py-6">
      <Access read={Permission.DISCOUNTS_READ} edit={Permission.DISCOUNTS_UPDATE}>
        <DiscountEditView storePublicId={storePublicId} discountPublicId={discountPublicId} />
      </Access>
    </div>
  );
}
