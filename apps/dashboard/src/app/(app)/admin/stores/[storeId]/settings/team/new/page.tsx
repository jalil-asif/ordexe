import { Metadata } from "next";
import { InviteMemberView } from "@/components/features/team/InviteMemberView";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Invite team member",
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
      <Access read={Permission.INVITES_CREATE}>
        <InviteMemberView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
