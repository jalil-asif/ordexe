"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import moment from "moment";
import { toast } from "sonner";
import { CalendarClock, Trash2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { useStoreEntitlements } from "@/hooks/use-billing";
import { useStoreAccess } from "@/hooks/use-store-access";
import { useStore, useStoreDeletionActions } from "@/hooks/use-stores";
import { toastMutationError } from "@/lib/mutation-errors";

/** From 3 days left to the end, the renewal banner turns red. */
const URGENT_DAYS = 3;

/**
 * Shown on every page of a store, to every member: a scheduled deletion,
 * or else a paid plan ending within 7 days without a renewal.
 */
export function StoreBanners() {
  const { storeId } = useParams<{ storeId: string }>();
  const { store } = useStore(storeId);
  if (!store) return null;
  if (store.deleteAt) return <DeletionBanner storePublicId={storeId} deleteAt={store.deleteAt} />;
  return <RenewalBanner storePublicId={storeId} />;
}

function DeletionBanner({ storePublicId, deleteAt }: { storePublicId: string; deleteAt: string }) {
  const { isOwner } = useStoreAccess(storePublicId);
  const { undo } = useStoreDeletionActions(storePublicId);

  return (
    <Alert variant="destructive" className="mb-6">
      <Trash2 />
      <AlertTitle>
        This store will be deleted on {moment(deleteAt).format("D MMM YYYY")}
      </AlertTitle>
      <AlertDescription>
        <p>
          Everything in it goes then, for good. Until then it works as usual,
          but its plan can&apos;t change.
          {!isOwner && " Only the store owner can undo this."}
        </p>
        {isOwner && (
          <Button
            size="sm"
            variant="outline"
            className="mt-3"
            disabled={undo.isPending}
            onClick={() =>
              undo.mutate(undefined, {
                onSuccess: () => toast.success("Deletion cancelled. Renewals are back on."),
                onError: toastMutationError,
              })
            }
          >
            Undo deletion
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

function RenewalBanner({ storePublicId }: { storePublicId: string }) {
  const { data } = useStoreEntitlements(storePublicId);
  const { isAdmin } = useStoreAccess(storePublicId);
  if (!data?.plan.renewalDue || !data.plan.endsAt) return null;

  const endsAt = moment(data.plan.endsAt);
  const daysLeft = Math.max(0, Math.ceil(endsAt.diff(moment(), "days", true)));
  const when = daysLeft === 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;

  return (
    <Alert variant={daysLeft <= URGENT_DAYS ? "destructive" : "warning"} className="mb-6">
      <CalendarClock />
      <AlertTitle>
        Your {data.plan.name} plan ends {when}, on {endsAt.format("D MMM YYYY, h:mm A")}
      </AlertTitle>
      <AlertDescription>
        <p>
          {isAdmin
            ? "Pay the renewal invoice to keep it; otherwise the store moves to the free Basic plan."
            : "Ask the store owner to renew it; otherwise the store moves to the free Basic plan."}
        </p>
        {isAdmin && (
          <Button size="sm" className="mt-3" asChild>
            <Link href={`/admin/stores/${storePublicId}/settings/billing`}>Pay now</Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
