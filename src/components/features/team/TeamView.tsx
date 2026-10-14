"use client";

import Link from "next/link";
import { PlusIcon, RefreshCwIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  useTeamMembers,
  useTeamInvites,
  useStoreMemberRole,
} from "@/hooks/use-team";
import { STORE_ROLE } from "@/types/team";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { TeamMembersTable } from "./TeamMembersTable";
import { TeamInvitesTable } from "./TeamInvitesTable";

interface TeamViewProps {
  storeId: string;
}

export function TeamView({ storeId }: TeamViewProps) {
  const {
    data: membersData,
    isLoading: isLoadingMembers,
    isError: isErrorMembers,
    refetch: refetchMembers,
    isRefetching: isRefetchingMembers,
  } = useTeamMembers(storeId);
  const {
    data: invitesData,
    isLoading: isLoadingInvites,
    isError: isErrorInvites,
    refetch: refetchInvites,
    isRefetching: isRefetchingInvites,
  } = useTeamInvites(storeId);
  const {
    data: myMembership,
    isPending: isLoadingMembership,
  } = useStoreMemberRole(storeId);

  const canManageMembers =
    !isLoadingMembership &&
    myMembership != null &&
    (myMembership.isOwner || myMembership.role === STORE_ROLE.ADMIN);

  const members = membersData?.data ?? [];
  const invites = invitesData?.data ?? [];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl font-semibold tracking-tight">Team</h2>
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
          <RoleGuard storeId={storeId} requiredRoles={[STORE_ROLE.ADMIN]} fallback={null}>
            <Button size="sm" className="gap-2" asChild>
              <Link href={`/admin/stores/${storeId}/settings/team/new`}>
                <PlusIcon className="size-4" />
                <span>Invite member</span>
              </Link>
            </Button>
          </RoleGuard>
        </div>
      </div>

      <Card className="overflow-hidden mb-6">
        {isErrorMembers ? (
          <div className="p-6 text-center text-muted-foreground">
            Failed to load team members. Please refresh the page.
          </div>
        ) : (
          <TeamMembersTable
            storeId={storeId}
            members={members}
            isLoading={isLoadingMembers}
            canManage={canManageMembers}
          />
        )}
      </Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold tracking-tight">Invitations</h2>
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

      <Card className="overflow-hidden">
        {isErrorInvites ? (
          <div className="p-6 text-center text-muted-foreground">
            Failed to load invites. Please refresh the page.
          </div>
        ) : (
          <TeamInvitesTable
            storeId={storeId}
            invites={invites}
            isLoading={isLoadingInvites}
            canManage={canManageMembers}
            isOwner={myMembership?.isOwner ?? false}
          />
        )}
      </Card>
    </>
  );
}
