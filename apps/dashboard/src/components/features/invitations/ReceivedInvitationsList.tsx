"use client";

import { MailOpen } from "lucide-react";
import { Card } from "@ordexe/ui/components/card";
import { useMyInvitations } from "@/hooks/use-team";
import { cn } from "@ordexe/ui/lib/utils";
import { ReceivedInvitationCard } from "./ReceivedInvitationCard";

/** Pending invitations for the signed-in user; renders nothing when there are none. */
export function ReceivedInvitationsList({ className }: { className?: string }) {
  const { data: invitations } = useMyInvitations();

  if (!invitations?.length) return null;

  return (
    <Card className={cn("p-4 sm:p-5 gap-4", className)}>
      <div className="flex items-center gap-2">
        <MailOpen className="size-4 text-primary" />
        <h2 className="text-sm font-semibold">
          {invitations.length === 1
            ? "You've been invited to join a store"
            : `You've been invited to join ${invitations.length} stores`}
        </h2>
      </div>
      <div className="divide-y divide-border">
        {invitations.map((invitation) => (
          <div key={invitation.id} className="py-3 first:pt-0 last:pb-0">
            <ReceivedInvitationCard invitation={invitation} />
          </div>
        ))}
      </div>
    </Card>
  );
}
