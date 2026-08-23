"use client";

import { useState } from "react";
import { format } from "date-fns";
import { MoreHorizontal, RotateCw } from "lucide-react";
import type { TeamInvite } from "@/types/team";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useRevokeInvite, useResendInvite } from "@/hooks/use-team";
import { toast } from "sonner";
import { RoleBadge } from "./role-badge";

interface TeamInvitesTableProps {
  storeId: string;
  invites: TeamInvite[];
  isLoading: boolean;
  canManage: boolean;
}

export function TeamInvitesTable({
  storeId,
  invites,
  isLoading,
  canManage,
}: TeamInvitesTableProps) {
  const revokeInvite = useRevokeInvite(storeId);
  const resendInvite = useResendInvite(storeId);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);

  const handleRevoke = (invite: TeamInvite) => {
    if (confirm(`Revoke the invite sent to ${invite.email}?`)) {
      setRevokingId(invite.id);
      revokeInvite.mutate(invite.id, {
        onSuccess: () => toast.success("Invite revoked"),
        onError: (err) => toast.error(err.message || "Failed to revoke invite"),
        onSettled: () => setRevokingId(null),
      });
    }
  };

  const handleResend = (invite: TeamInvite) => {
    setResendingId(invite.id);
    resendInvite.mutate(invite.id, {
      onSuccess: () => toast.success("Invite resent"),
      onError: (err) => toast.error(err.message || "Failed to resend invite"),
      onSettled: () => setResendingId(null),
    });
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading invites...
      </div>
    );
  }

  if (invites.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      {/* Mobile View */}
      <div className="flex flex-col sm:hidden w-full">
        <div className="px-4 py-3 border-b border-border bg-subtle/30">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Invitations
          </span>
        </div>
        {invites.map((invite) => {
          return (
            <div
              key={invite.id}
              className="flex items-start justify-between gap-4 p-4 border-b border-border last:border-0 hover:bg-subtle/30"
            >
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-sm text-foreground">
                    {invite.email}
                  </span>
                  <RoleBadge role={invite.role} />
                  <span className="text-xs text-muted-foreground">
                    Sent {format(new Date(invite.createdAt), "dd MMM yyyy")}
                  </span>
                </div>
                {canManage && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleResend(invite)}
                        disabled={resendingId === invite.id}
                      >
                        <RotateCw className="size-3" />
                        Resend
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => handleRevoke(invite)}
                        disabled={revokingId === invite.id}
                      >
                        Revoke
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
            </div>
          );
        })}
      </div>

      {/* Desktop View */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Sent</TableHead>
              {canManage && (
                <TableHead className="text-right pr-4 w-12" />
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {invites.map((invite) => {
              return (
                <TableRow
                  key={invite.id}
                  className="border-border hover:bg-subtle/30 transition-colors"
                >
                  <TableCell className="font-medium text-foreground">
                    {invite.email}
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={invite.role} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {format(new Date(invite.createdAt), "dd MMM yyyy")}
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right pr-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleResend(invite)}
                            disabled={resendingId === invite.id}
                          >
                            <RotateCw className="size-3" />
                            Resend
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => handleRevoke(invite)}
                            disabled={revokingId === invite.id}
                          >
                            Revoke
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
