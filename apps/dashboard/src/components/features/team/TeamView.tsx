"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, LogOutIcon, PlusIcon, RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@ordexe/ui/components/card";
import { Button } from "@ordexe/ui/components/button";
import {
  useTeamMembers,
  useTeamInvites,
  useStoreMemberRole,
  useLeaveStore,
  useStaffSeats,
} from "@/hooks/use-team";
import { useAuth } from "@/hooks/use-auth";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { STORE_ROLE } from "@/types/team";
import { UpgradeBanner } from "@/components/features/billing/UpgradeBanner";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { TeamMembersTable } from "./TeamMembersTable";
import { TeamInvitesTable } from "./TeamInvitesTable";

interface TeamViewProps {
  storePublicId: string;
}

export function TeamView({ storePublicId }: TeamViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const leaveStore = useLeaveStore(storePublicId);
  const {
    data: membersData,
    isLoading: isLoadingMembers,
    isError: isErrorMembers,
    refetch: refetchMembers,
    isRefetching: isRefetchingMembers,
  } = useTeamMembers(storePublicId);
  const {
    data: invitesData,
    isLoading: isLoadingInvites,
    isError: isErrorInvites,
    refetch: refetchInvites,
    isRefetching: isRefetchingInvites,
  } = useTeamInvites(storePublicId);
  const { data: myMembership, isPending: isLoadingMembership } =
    useStoreMemberRole(storePublicId);

  const canManageMembers =
    !isLoadingMembership &&
    myMembership != null &&
    (myMembership.isOwner || myMembership.role === STORE_ROLE.ADMIN);

  const isOwner = myMembership?.isOwner ?? false;
  const members = membersData?.data ?? [];
  const invites = invitesData?.data ?? [];
  const seats = useStaffSeats(storePublicId);
  const showUpgrade = useUpgradePrompt(storePublicId);

  const handleLeave = () => {
    if (
      !confirm(
        "Leave this store? You will lose access until you are invited again.",
      )
    ) {
      return;
    }
    leaveStore.mutate(undefined, {
      onSuccess: () => {
        toast.success("You left the store");
        router.replace("/admin/stores");
      },
      onError: (error) =>
        toast.error(error.message || "Could not leave the store"),
    });
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl font-medium">Team</h2>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => refetchMembers()}
            disabled={isRefetchingMembers}
          >
            <RefreshCwIcon
              className={`size-4 ${isRefetchingMembers ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </Button>
          {myMembership && !isOwner && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={handleLeave}
              disabled={leaveStore.isPending}
            >
              <LogOutIcon className="size-4" />
              <span>Leave store</span>
            </Button>
          )}
          <RoleGuard
            storePublicId={storePublicId}
            requiredRoles={[STORE_ROLE.ADMIN]}
            fallback={null}
          >
            {seats.full ? (
              <Button
                size="sm"
                className="gap-2"
                onClick={() => showUpgrade({ feature: "max-staff-accounts", usage: seats.usage })}
              >
                <Lock className="size-4" />
                <span>Invite member</span>
              </Button>
            ) : (
              <Button size="sm" className="gap-2" asChild>
                <Link href={`/admin/stores/${storePublicId}/settings/team/new`}>
                  <PlusIcon className="size-4" />
                  <span>Invite member</span>
                </Link>
              </Button>
            )}
          </RoleGuard>
        </div>
      </div>

      {canManageMembers && seats.full && seats.usage && (
        <UpgradeBanner
          storePublicId={storePublicId}
          feature="max-staff-accounts"
          usage={seats.usage}
          className="mb-4"
        />
      )}

      <Card className="overflow-hidden mb-6 p-0">
        {isErrorMembers ? (
          <div className="px-6 py-10 text-center text-muted-foreground">
            Failed to load team members. Please refresh the page.
          </div>
        ) : (
          <TeamMembersTable
            storePublicId={storePublicId}
            members={members}
            isLoading={isLoadingMembers}
            canManage={canManageMembers}
            isOwner={isOwner}
            currentUserId={user?.id}
          />
        )}
      </Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-medium">Invitations</h2>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => refetchInvites()}
          disabled={isRefetchingInvites}
        >
          <RefreshCwIcon
            className={`size-4 ${isRefetchingInvites ? "animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </Button>
      </div>

      <Card className="overflow-hidden p-0">
        {isErrorInvites ? (
          <div className="px-6 py-10 text-center text-muted-foreground">
            Failed to load invites. Please refresh the page.
          </div>
        ) : (
          <TeamInvitesTable
            storePublicId={storePublicId}
            invites={invites}
            isLoading={isLoadingInvites}
            canManage={canManageMembers}
            isOwner={isOwner}
          />
        )}
      </Card>
    </>
  );
}
