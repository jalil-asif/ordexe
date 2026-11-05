import { Metadata } from "next";
import { InviteMemberView } from "@/components/features/team/InviteMemberView";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { STORE_ROLE } from "@/types/team";

export const metadata: Metadata = {
  title: "Invite team member | Ordexe",
  description: "Invite a new member to your store team",
};

export default async function NewTeamInvitePage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="py-6">
      <RoleGuard storePublicId={storePublicId} requiredRoles={[STORE_ROLE.ADMIN]}>
        <InviteMemberView storePublicId={storePublicId} />
      </RoleGuard>
    </div>
  );
}
