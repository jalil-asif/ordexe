"use client";

import { useState } from "react";
import { Crown, MoreHorizontal, Trash2, UserCog } from "lucide-react";
import { STORE_ROLE, type StoreRole, type TeamMember } from "@/types/team";
import { Avatar, AvatarImage, AvatarFallback } from "@ordexe/ui/components/avatar";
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
  useRemoveMember,
  useTransferOwnership,
  useUpdateMemberRole,
} from "@/hooks/use-team";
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
  const transferOwnership = useTransferOwnership(storePublicId);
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

  const handleTransfer = (member: TeamMember) => {
    if (
      !confirm(
        `Make ${memberLabel(member)} the owner of this store? You will stay an admin, but only the new owner can delete the store, manage admins or transfer ownership again.`,
      )
    ) {
      return;
    }
    setBusyId(member.id);
    // The body takes the member's int user id.
    transferOwnership.mutate(member.id, {
      onSuccess: () => toast.success(`${memberLabel(member)} now owns this store`),
      onError: (err) => toast.error(err.message || "Failed to transfer ownership"),
      onSettled: () => setBusyId(null),
    });
  };

  const renderActions = (member: TeamMember) =>
    canManageMember(member) && (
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
          {isOwner && member.role === STORE_ROLE.ADMIN && (
            <DropdownMenuItem onClick={() => handleTransfer(member)}>
              <Crown className="size-4" />
              Make owner
            </DropdownMenuItem>
          )}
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
