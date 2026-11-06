import type { Metadata } from "next";
import { StorePortalNavbar } from "@/components/features/stores/StorePortalNavbar";
import { InvitationView } from "@/components/features/invitations/InvitationView";

export const metadata: Metadata = {
  title: "Store invitation | Ordexe",
  description: "Join a store on Ordexe",
};

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ inviteId: string }>;
}) {
  const { inviteId: invitePublicId } = await params;

  return (
    <>
      <StorePortalNavbar />
      <InvitationView invitePublicId={invitePublicId} />
    </>
  );
}
