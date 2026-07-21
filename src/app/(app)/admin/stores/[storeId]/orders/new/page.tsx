import type { Metadata } from "next";
import { AdminOrderCreationWrapper } from "@/components/features/orders/form/AdminOrderCreationWrapper";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Create Order (${storeId}) | Ordexe`,
    description: "Create a new order.",
  };
}

export default async function NewOrderPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;

  return (
    <div className="py-6">
      <AdminOrderCreationWrapper storeId={storeId} />
    </div>
  );
}
