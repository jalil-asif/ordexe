"use client";

import { useState } from "react";
import { MoreHorizontal, Trash2 } from "lucide-react";
import type { TeamMember } from "@/types/team";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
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
import { useRemoveMember } from "@/hooks/use-team";
import { toast } from "sonner";
import { RoleBadge } from "./role-badge";

interface TeamMembersTableProps {
  storeId: string;
  members: TeamMember[];
  isLoading: boolean;
  canManage: boolean;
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
  storeId,
  members,
  isLoading,
  canManage,
}: TeamMembersTableProps) {
  const removeMember = useRemoveMember(storeId);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = (member: TeamMember) => {
    if (
      confirm(`Are you sure you want to remove ${member.name || member.email}?`)
    ) {
      setRemovingId(member.id);
      removeMember.mutate(member.id, {
        onSuccess: () => toast.success("Member removed"),
        onError: (err) => toast.error(err.message || "Failed to remove member"),
        onSettled: () => setRemovingId(null),
      });
    }
  };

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
                {canManage && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => handleRemove(member)}
                        disabled={removingId === member.id}
                      >
                        <Trash2 className="size-4 mr-2" />
                        Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {member.email}
              </div>
              <div>
                <RoleBadge role={member.role} />
              </div>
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
              {canManage && (
                <TableHead className="text-right pr-4 w-12" />
              )}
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
                        <AvatarImage
                          src={member.avatarUrl}
                          alt={member.name}
                        />
                      ) : null}
                      <AvatarFallback>
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-foreground">
                      {member.name || "Unknown"}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {member.email}
                </TableCell>
                <TableCell>
                  <RoleBadge role={member.role} />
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
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleRemove(member)}
                          disabled={removingId === member.id}
                        >
                          <Trash2 className="size-4 mr-2" />
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
