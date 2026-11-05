"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MailX } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Card } from "@ordexe/ui/components/card";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useInvitation } from "@/hooks/use-team";
import { ReceivedInvitationCard } from "./ReceivedInvitationCard";

const INVITATION_EXPIRED = "INVITATION_EXPIRED";

function InvitationMessage({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="text-center space-y-3 py-4">
      <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted">
        {icon}
      </div>
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="text-sm text-muted-foreground space-y-3">{children}</div>
    </div>
  );
}

/** Landing page for a shared invite link. */
export function InvitationView({ invitePublicId }: { invitePublicId: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { data: invitation, isLoading, error } = useInvitation(invitePublicId);
  const hasStores = Boolean(user?.stores?.length);
  const exitHref = hasStores ? "/admin/stores" : "/onboarding";

  let content: React.ReactNode;
  if (isLoading) {
    content = (
      <div className="space-y-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  } else if (error?.code === INVITATION_EXPIRED) {
    content = (
      <InvitationMessage icon={<Clock className="size-5" />} title="This invitation has expired">
        <p>Ask the store owner or an admin to renew it, then open the new link.</p>
        <Button variant="outline" asChild>
          <Link href={exitHref}>Continue</Link>
        </Button>
      </InvitationMessage>
    );
  } else if (error || !invitation) {
    content = (
      <InvitationMessage icon={<MailX className="size-5" />} title="Invitation not found">
        <p>
          It may have been revoked or already used, or it was sent to a
          different email. You&apos;re signed in as{" "}
          <strong className="text-foreground">{user?.email}</strong>.
        </p>
        <div className="flex justify-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/signout">Use another account</Link>
          </Button>
          <Button asChild>
            <Link href={exitHref}>Continue</Link>
          </Button>
        </div>
      </InvitationMessage>
    );
  } else {
    content = (
      <div className="space-y-5">
        <div>
          <h1 className="text-lg font-semibold">Join {invitation.store.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            You&apos;ve been invited to help run this store on Ordexe.
          </p>
        </div>
        <ReceivedInvitationCard
          invitation={invitation}
          onDeclined={() => router.replace(exitHref)}
        />
      </div>
    );
  }

  return (
    <main className="flex justify-center px-4 py-12 sm:py-20">
      <Card className="w-full max-w-lg p-6 sm:p-8">{content}</Card>
    </main>
  );
}
