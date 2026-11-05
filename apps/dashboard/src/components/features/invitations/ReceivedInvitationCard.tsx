"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@ordexe/ui/components/avatar";
import { Button } from "@ordexe/ui/components/button";
import { useAcceptInvitation, useDeclineInvitation } from "@/hooks/use-team";
import { RoleBadge } from "@/components/features/team/role-badge";
import type { ReceivedInvitation } from "@/types/team";

interface ReceivedInvitationCardProps {
  invitation: ReceivedInvitation;
  /** Called after a decline, e.g. to leave a dedicated invitation page. */
  onDeclined?: () => void;
}

/** One invitation addressed to the signed-in user, with join/decline actions. */
export function ReceivedInvitationCard({
  invitation,
  onDeclined,
}: ReceivedInvitationCardProps) {
  const router = useRouter();
  const accept = useAcceptInvitation();
  const decline = useDeclineInvitation();
  const isBusy = accept.isPending || decline.isPending;
  const { store } = invitation;

  const handleAccept = () =>
    accept.mutate(invitation.publicId, {
      onSuccess: () => {
        toast.success(`You joined ${store.name}`);
        router.push(`/admin/stores/${store.publicId}`);
      },
      onError: (error) => toast.error(error.message || "Could not join the store"),
    });

  const handleDecline = () =>
    decline.mutate(invitation.publicId, {
      onSuccess: () => {
        toast.success("Invitation declined");
        onDeclined?.();
      },
      onError: (error) => toast.error(error.message || "Could not decline the invitation"),
    });

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 min-w-0">
        <Avatar className="size-11 rounded-xl">
          {store.storeLogo && <AvatarImage src={store.storeLogo} alt="" />}
          <AvatarFallback className="rounded-xl bg-primary text-primary-foreground font-semibold">
            {store.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 space-y-1">
          <p className="font-medium truncate">{store.name}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <RoleBadge role={invitation.role} />
            {invitation.invitedBy && <span>Invited by {invitation.invitedBy.name}</span>}
            <span>· Expires {format(new Date(invitation.expiresAt), "dd MMM")}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Button variant="outline" size="sm" onClick={handleDecline} disabled={isBusy}>
          {decline.isPending && <Loader2 className="animate-spin" />}
          Decline
        </Button>
        <Button size="sm" onClick={handleAccept} disabled={isBusy}>
          {accept.isPending && <Loader2 className="animate-spin" />}
          Join store
        </Button>
      </div>
    </div>
  );
}
