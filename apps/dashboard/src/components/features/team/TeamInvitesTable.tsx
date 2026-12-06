"use client";

import { useState } from "react";
import moment from "moment";
import { Link2, MoreHorizontal, RotateCw } from "lucide-react";
import type { TeamInvite } from "@/types/team";
import { usePermissions } from "@/hooks/use-permissions";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  getInvitationUrl,
  useRenewInvite,
  useRevokeInvite,
} from "@/hooks/use-team";
import { toast } from "sonner";
import { RoleBadge } from "./role-badge";
import { Permission } from "@/lib/permissions";

interface TeamInvitesTableProps {
  storePublicId: string;
  invites: TeamInvite[];
  isLoading: boolean;
}

async function copyInviteLink(invite: TeamInvite) {
  try {
    await navigator.clipboard.writeText(getInvitationUrl(invite.publicId));
    toast.success("Invite link copied", {
      description: `Send it to ${invite.email}. They must sign in with this email.`,
    });
  } catch {
    toast.error("Could not copy the link");
  }
}

function InviteStatus({ invite }: { invite: TeamInvite }) {
  if (invite.isExpired) {
    return <Badge variant="secondary">Expired</Badge>;
  }
  return (
    <span className="text-xs text-muted-foreground">
      Expires {moment(invite.expiresAt).format("DD MMM YYYY")}
    </span>
  );
}

export function TeamInvitesTable({
  storePublicId,
  invites,
  isLoading,
}: TeamInvitesTableProps) {
  const revokeInvite = useRevokeInvite(storePublicId);
  const renewInvite = useRenewInvite(storePublicId);
  const [revokingId, setRevokingId] = useState<number | null>(null);
  const [renewingId, setRenewingId] = useState<number | null>(null);

  const { can, manageableRoles } = usePermissions();
  const canRenew = can(Permission.INVITES_CREATE);
  const canRevoke = can(Permission.INVITES_REVOKE);
  const showActions = canRenew || canRevoke;

  // Each invitation only by someone who may manage its role.
  const canManageInvite = (invite: TeamInvite) =>
    manageableRoles.includes(invite.role) && (canRenew || canRevoke);

  const handleRevoke = (invite: TeamInvite) => {
    if (confirm(`Revoke the invite sent to ${invite.email}?`)) {
      setRevokingId(invite.id);
      revokeInvite.mutate(invite.publicId, {
        onSuccess: () => toast.success("Invite revoked"),
        onError: (err: Error) => toast.error(err.message || "Failed to revoke invite"),
        onSettled: () => setRevokingId(null),
      });
    }
  };

  const handleRenew = (invite: TeamInvite) => {
    setRenewingId(invite.id);
    renewInvite.mutate(invite.publicId, {
      onSuccess: () => toast.success("Invite renewed for 7 days"),
      onError: (err: Error) => toast.error(err.message || "Failed to renew invite"),
      onSettled: () => setRenewingId(null),
    });
  };

  const renderActions = (invite: TeamInvite) =>
    canManageInvite(invite) && (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={`Actions for ${invite.email}`}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {!invite.isExpired && (
            <DropdownMenuItem onClick={() => copyInviteLink(invite)}>
              <Link2 className="size-3" />
              Copy invite link
            </DropdownMenuItem>
          )}
          {canRenew && (
            <DropdownMenuItem
              onClick={() => handleRenew(invite)}
              disabled={renewingId === invite.id}
            >
              <RotateCw className="size-3" />
              {invite.isExpired ? "Renew invite" : "Extend 7 days"}
            </DropdownMenuItem>
          )}
          {canRevoke && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => handleRevoke(invite)}
              disabled={revokingId === invite.id}
            >
              Revoke
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );

  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading invites...
      </div>
    );
  }

  if (invites.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        No pending invitations.
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile View */}
      <div className="flex flex-col sm:hidden w-full">
        {invites.map((invite) => (
          <div
            key={invite.id}
            className="flex items-start justify-between gap-4 p-4 border-b border-border last:border-0 hover:bg-subtle/30"
          >
            <div className="flex flex-col gap-1">
              <span className="font-medium text-sm text-foreground">{invite.email}</span>
              <RoleBadge role={invite.role} />
              <span className="text-xs text-muted-foreground">
                Sent {moment(invite.createdAt).format("DD MMM YYYY")}
              </span>
              <InviteStatus invite={invite} />
            </div>
            {renderActions(invite)}
          </div>
        ))}
      </div>

      {/* Desktop View */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Sent</TableHead>
              <TableHead>Status</TableHead>
              {showActions && <TableHead className="text-right pr-4 w-12" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {invites.map((invite) => (
              <TableRow
                key={invite.id}
                className="border-border hover:bg-subtle/30 transition-colors"
              >
                <TableCell className="font-medium text-foreground">{invite.email}</TableCell>
                <TableCell>
                  <RoleBadge role={invite.role} />
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {moment(invite.createdAt).format("DD MMM YYYY")}
                </TableCell>
                <TableCell>
                  <InviteStatus invite={invite} />
                </TableCell>
                {showActions && (
                  <TableCell className="text-right pr-4">{renderActions(invite)}</TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
