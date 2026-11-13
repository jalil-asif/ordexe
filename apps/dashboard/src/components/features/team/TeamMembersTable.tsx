"use client";

import { useState } from "react";
import { Lock, MoreHorizontal, Trash2, UserCheck, UserCog } from "lucide-react";
import { STORE_ROLE, type StoreRole, type TeamMember } from "@/types/team";
import { Avatar, AvatarImage, AvatarFallback } from "@ordexe/ui/components/avatar";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import {
  useActivateMember,
  useRemoveMember,
  useStaffSeats,
  useUpdateMemberRole,
} from "@/hooks/use-team";
import { usePlanLimitHandler, useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { toast } from "sonner";
import { OwnerBadge, ROLE_LABELS, RoleBadge } from "./role-badge";

interface TeamMembersTableProps {
  storePublicId: string;
  members: TeamMember[];
  isLoading: boolean;
  /** Owner or store admin. */
  canManage: boolean;
  /** Whether the current user owns the store. */
  isOwner: boolean;
  currentUserId: number | undefined;
}

const ALL_ROLES: StoreRole[] = [STORE_ROLE.ADMIN, STORE_ROLE.STAFF, STORE_ROLE.VIEWER];

/** Paused: over the plan's staff accounts since it ended; a plan with a seat brings them back. */
function MemberStatus({ member }: { member: TeamMember }) {
  if (member.status === "suspended") {
    return <Badge variant="destructive">Paused</Badge>;
  }
  return <span className="text-xs text-muted-foreground">Active</span>;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function TeamMembersTable({
  storePublicId,
  members,
  isLoading,
  canManage,
  isOwner,
  currentUserId,
}: TeamMembersTableProps) {
  const removeMember = useRemoveMember(storePublicId);
  const updateRole = useUpdateMemberRole(storePublicId);
  const activateMember = useActivateMember(storePublicId);
  const seats = useStaffSeats(storePublicId);
  const showUpgrade = useUpgradePrompt(storePublicId);
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const [busyId, setBusyId] = useState<number | null>(null);

  // Mirrors the API: nobody manages the owner or themselves here, and only
  // the owner manages admins.
  const canManageMember = (member: TeamMember) =>
    canManage &&
    !member.isOwner &&
    member.id !== currentUserId &&
    (isOwner || member.role !== STORE_ROLE.ADMIN);

  const assignableRoles = isOwner
    ? ALL_ROLES
    : ALL_ROLES.filter((role) => role !== STORE_ROLE.ADMIN);

  const memberLabel = (member: TeamMember) => member.name || member.email;

  const handleRemove = (member: TeamMember) => {
    if (!confirm(`Are you sure you want to remove ${memberLabel(member)}?`)) return;
    setBusyId(member.id);
    removeMember.mutate(member.publicId, {
      onSuccess: () => toast.success("Member removed"),
      onError: (err) => toast.error(err.message || "Failed to remove member"),
      onSettled: () => setBusyId(null),
    });
  };

  const handleRoleChange = (member: TeamMember, role: StoreRole) => {
    if (role === member.role) return;
    setBusyId(member.id);
    updateRole.mutate(
      { memberPublicId: member.publicId, role },
      {
        onSuccess: () =>
          toast.success(`${memberLabel(member)} is now ${ROLE_LABELS[role].toLowerCase()}`),
        onError: (err) => toast.error(err.message || "Failed to change role"),
        onSettled: () => setBusyId(null),
      },
    );
  };

  const handleActivate = (member: TeamMember) => {
    setBusyId(member.id);
    activateMember.mutate(member.publicId, {
      onSuccess: () => toast.success(`${memberLabel(member)} is active again`),
      onError: (err) => {
        if (handlePlanLimit(err)) return;
        toast.error(err.message || "Failed to make member active");
      },
      onSettled: () => setBusyId(null),
    });
  };

  const renderActions = (member: TeamMember) => {
    // A paused member: back at once while a staff account is free, else after an upgrade.
    if (member.status === "suspended") {
      if (!canManageMember(member)) return null;
      if (!seats.full) {
        return (
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={busyId === member.id}
            onClick={() => handleActivate(member)}
          >
            <UserCheck className="size-4" />
            Make active
          </Button>
        );
      }
      return (
        <Button
          size="sm"
          className="gap-2"
          onClick={() =>
            showUpgrade(
              "Member paused",
              `${memberLabel(member)} is paused: your plan has no staff account left for them. Upgrade your plan to give them access again.`,
            )
          }
        >
          <Lock className="size-4" />
          Upgrade
        </Button>
      );
    }
    return canManageMember(member) && (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            disabled={busyId === member.id}
            aria-label={`Actions for ${memberLabel(member)}`}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <UserCog className="size-4" />
              Change role
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup
                value={member.role}
                onValueChange={(value) => handleRoleChange(member, value as StoreRole)}
              >
                {assignableRoles.map((role) => (
                  <DropdownMenuRadioItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => handleRemove(member)}
          >
            <Trash2 className="size-4" />
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const renderRole = (member: TeamMember) => (
    <div className="flex flex-wrap items-center gap-1.5">
      {member.isOwner ? <OwnerBadge /> : <RoleBadge role={member.role} />}
      {member.id === currentUserId && (
        <span className="text-xs text-muted-foreground">(you)</span>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading team members...
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground">
        No team members found.
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile View */}
      <div className="flex flex-col sm:hidden w-full">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-start gap-4 p-4 border-b border-border last:border-0 hover:bg-subtle/30"
          >
            <Avatar size="sm">
              {member.avatarUrl ? (
                <AvatarImage src={member.avatarUrl} alt={member.name} />
              ) : null}
              <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1 w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-foreground">
                  {member.name || "Unknown"}
                </span>
                {renderActions(member)}
              </div>
              <div className="text-sm text-muted-foreground">{member.email}</div>
              {renderRole(member)}
              <MemberStatus member={member} />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop View */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead>Member</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              {canManage && <TableHead className="text-right pr-4 w-12" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => (
              <TableRow
                key={member.id}
                className="border-border hover:bg-subtle/30 transition-colors"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar size="sm">
                      {member.avatarUrl ? (
                        <AvatarImage src={member.avatarUrl} alt={member.name} />
                      ) : null}
                      <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-foreground">
                      {member.name || "Unknown"}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{member.email}</TableCell>
                <TableCell>{renderRole(member)}</TableCell>
                <TableCell>
                  <MemberStatus member={member} />
                </TableCell>
                {canManage && (
                  <TableCell className="text-right pr-4">{renderActions(member)}</TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
