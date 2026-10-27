"use client";

import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@ordexe/ui/components/avatar";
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
  PLATFORM_ROLE,
  USER_STATUS,
  USER_STATUS_COLORS,
  USER_STATUS_LABELS,
  type PlatformUser,
  type UserStatus,
} from "@/types/user";

interface PlatformUsersTableProps {
  users: PlatformUser[];
  isLoading: boolean;
  currentUserId: string | undefined;
  onChangeStatus: (user: PlatformUser, status: UserStatus) => void;
}

function UserIdentity({ user }: { user: PlatformUser }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <Avatar size="sm">
        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
        <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="font-medium truncate flex items-center gap-1.5">
          {user.name}
          {user.platformRole === PLATFORM_ROLE.ADMIN && (
            <Badge variant="secondary" className="text-[10px] uppercase">
              Admin
            </Badge>
          )}
        </p>
        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
      </div>
    </div>
  );
}

function StatusCell({ user }: { user: PlatformUser }) {
  return (
    <div>
      <Badge variant={USER_STATUS_COLORS[user.status]}>
        {USER_STATUS_LABELS[user.status]}
      </Badge>
      {user.statusReason && (
        <p className="text-xs text-muted-foreground mt-1 max-w-56 truncate" title={user.statusReason}>
          {user.statusReason}
        </p>
      )}
    </div>
  );
}

export function PlatformUsersTable({
  users,
  isLoading,
  currentUserId,
  onChangeStatus,
}: PlatformUsersTableProps) {
  // Mirrors the API: no changes to yourself or to other platform admins.
  const canManage = (user: PlatformUser) =>
    user.id !== currentUserId && user.platformRole !== PLATFORM_ROLE.ADMIN;

  const renderActions = (user: PlatformUser) =>
    canManage(user) && (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={`Actions for ${user.email}`}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {user.status !== USER_STATUS.ACTIVE && (
            <DropdownMenuItem onClick={() => onChangeStatus(user, USER_STATUS.ACTIVE)}>
              Reactivate
            </DropdownMenuItem>
          )}
          {user.status !== USER_STATUS.SUSPENDED && (
            <DropdownMenuItem onClick={() => onChangeStatus(user, USER_STATUS.SUSPENDED)}>
              Suspend
            </DropdownMenuItem>
          )}
          {user.status !== USER_STATUS.BANNED && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => onChangeStatus(user, USER_STATUS.BANNED)}
            >
              Ban
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );

  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading users...
      </div>
    );
  }

  if (users.length === 0) {
    return <div className="p-8 text-center text-sm text-muted-foreground">No users found.</div>;
  }

  return (
    <>
      {/* Mobile */}
      <ul className="md:hidden divide-y divide-border">
        {users.map((user) => (
          <li key={user.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <UserIdentity user={user} />
              {renderActions(user)}
            </div>
            <div className="flex items-end justify-between gap-3">
              <StatusCell user={user} />
              <span className="text-xs text-muted-foreground">
                {user.ownedStores} owned · {user.memberships} memberships
              </span>
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead className="pl-4">User</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Stores</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right pr-4 w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} className="border-border">
                <TableCell className="pl-4">
                  <UserIdentity user={user} />
                </TableCell>
                <TableCell>
                  <StatusCell user={user} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                  {user.ownedStores} owned · {user.memberships} memberships
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">
                  {format(new Date(user.createdAt), "dd MMM yyyy")}
                </TableCell>
                <TableCell className="pr-4 text-right">{renderActions(user)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
