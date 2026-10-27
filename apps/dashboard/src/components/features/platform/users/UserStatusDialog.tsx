"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import { useUpdatePlatformUserStatus } from "@/hooks/use-platform-users";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";
import { USER_STATUS, type PlatformUser, type UserStatus } from "@/types/user";

const MIN_REASON_LENGTH = 3;

const COPY: Record<
  UserStatus,
  { title: string; action: string; done: string; description: string }
> = {
  active: {
    title: "Reactivate account",
    action: "Reactivate",
    done: "reactivated",
    description: "The user can sign in and use their stores again.",
  },
  suspended: {
    title: "Suspend account",
    action: "Suspend",
    done: "suspended",
    description:
      "The user is signed out and cannot sign in until reactivated. Their stores and storefronts are not changed.",
  },
  banned: {
    title: "Ban account",
    action: "Ban",
    done: "banned",
    description:
      "Use for abuse or fraud. The user is signed out and cannot sign in. Their stores and storefronts are not changed.",
  },
};

interface UserStatusDialogProps {
  user: PlatformUser | null;
  status: UserStatus | null;
  onOpenChange: (open: boolean) => void;
}

export function UserStatusDialog({ user, status, onOpenChange }: UserStatusDialogProps) {
  return (
    <Dialog open={Boolean(user && status)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {user && status && (
          // Keyed so the reason resets for each change.
          <StatusForm
            key={`${user.id}-${status}`}
            user={user}
            status={status}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatusForm({
  user,
  status,
  onDone,
}: {
  user: PlatformUser;
  status: UserStatus;
  onDone: () => void;
}) {
  const [reason, setReason] = useState("");
  const updateStatus = useUpdatePlatformUserStatus();
  const copy = COPY[status];
  const needsReason = status !== USER_STATUS.ACTIVE;
  const reasonTooShort = needsReason && reason.trim().length < MIN_REASON_LENGTH;

  const handleConfirm = () =>
    updateStatus.mutate(
      { userId: user.id, status, reason: needsReason ? reason.trim() : undefined },
      {
        onSuccess: () => {
          toast.success(`${user.name} was ${copy.done}`);
          onDone();
        },
        onError: (error) =>
          toast.error(error.message || "Could not update the account", {
            description: formatApiErrorDetails(error),
          }),
      },
    );

  return (
    <>
      <DialogHeader>
        <DialogTitle>{copy.title}</DialogTitle>
        <DialogDescription>
          <strong className="text-foreground">{user.name}</strong> ({user.email}).{" "}
          {copy.description}
        </DialogDescription>
      </DialogHeader>

      {needsReason && (
        <div className="space-y-2">
          <Label htmlFor="status-reason">Reason (visible to platform admins)</Label>
          <Textarea
            id="status-reason"
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="e.g. Repeated fraudulent orders reported by customers"
          />
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={updateStatus.isPending}>
          Cancel
        </Button>
        <Button
          type="button"
          variant={needsReason ? "destructive" : "default"}
          onClick={handleConfirm}
          disabled={updateStatus.isPending || reasonTooShort}
        >
          {updateStatus.isPending && <Loader2 className="animate-spin" />}
          {copy.action}
        </Button>
      </DialogFooter>
    </>
  );
}
