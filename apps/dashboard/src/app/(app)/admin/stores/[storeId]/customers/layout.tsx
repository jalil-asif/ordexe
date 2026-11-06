import type { ReactNode } from "react";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { STORE_ROLE } from "@/types/team";

/** Customer records are hidden from viewers; the API enforces the same rule. */
export default async function CustomersLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <RoleGuard storePublicId={storePublicId} requiredRoles={[STORE_ROLE.ADMIN, STORE_ROLE.STAFF]}>
      {children}
    </RoleGuard>
  );
}
