"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import moment from "moment";
import { toast } from "sonner";
import { CalendarClock, CirclePause, Trash2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { useStoreEntitlements } from "@/hooks/use-billing";
import { useStoreAccess } from "@/hooks/use-store-access";
import { useAuth } from "@/hooks/use-auth";
import { useMakeStoreLive, useStore, useStoreDeletionActions } from "@/hooks/use-stores";
import { toastMutationError } from "@/lib/mutation-errors";
import { daysLeft as daysUntil, describePauses, URGENT_DAYS } from "@/lib/subscription";
import type { UserStore } from "@/types/user";

/**
 * Shown on every page of a store, to every member: a scheduled deletion,
 * else a pause by plan limits, else a paid plan in its last 7 days that
 * isn't renewed yet or would pause stores or members when it ends.
 */
export function StoreBanners() {
  const { storeId } = useParams<{ storeId: string }>();
  const { store } = useStore(storeId);
  const { user } = useAuth();
  const userStore = user?.stores.find((s) => s.publicId === storeId);
  if (!store) return null;
  if (store.deleteAt) return <DeletionBanner storePublicId={storeId} deleteAt={store.deleteAt} />;
  if (userStore?.pausedAt || userStore?.pausesOn) return <PauseBanner store={userStore} />;
  return <RenewalBanner storePublicId={storeId} />;
}

function PauseBanner({ store }: { store: UserStore }) {
  const makeLive = useMakeStoreLive(store.publicId);
  const paused = Boolean(store.pausedAt);

  return (
    <Alert variant={paused ? "destructive" : "warning"} className="mb-6">
      <CirclePause />
      <AlertTitle>
        {paused
          ? "This store is paused"
          : `This store will be paused on ${moment(store.pausesOn).format("D MMM YYYY, h:mm A")}`}
      </AlertTitle>
      <AlertDescription>
        <p>
          {paused
            ? "Your plan allows one store, so its storefront is offline and the dashboard is read-only."
            : "Your plan allows one store. Its storefront will go offline then, and the dashboard will be read-only."}
          {store.isOwner
            ? " Buy a plan with multiple stores to keep them all, or keep this store instead of your other one."
            : " Only the store owner can keep it."}
        </p>
        {store.isOwner && (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" asChild>
              <Link href={`/admin/stores/${store.publicId}/settings/billing`}>Upgrade</Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={makeLive.isPending}
              onClick={() =>
                makeLive.mutate(undefined, {
                  onSuccess: () =>
                    toast.success("This store stays live. Your other store pauses in its place."),
                  onError: toastMutationError,
                })
              }
            >
              Keep this store instead
            </Button>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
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
  const { isOwner } = useStoreAccess(storePublicId);
  const plan = data?.plan;
  if (!plan?.endsAt || !(plan.renewalDue || plan.pauses)) return null;

  const endsAt = moment(plan.endsAt);
  const daysLeft = daysUntil(plan.endsAt);
  const when = daysLeft === 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;

  return (
    <Alert variant={daysLeft <= URGENT_DAYS ? "destructive" : "warning"} className="mb-6">
      <CalendarClock />
      <AlertTitle>
        Your {plan.name} plan ends {when}, on {endsAt.format("D MMM YYYY, h:mm A")}
      </AlertTitle>
      <AlertDescription>
        <p>
          {!plan.renewalDue
            ? "It was cancelled, so the store then moves to the free Basic plan."
            : isOwner
              ? "Pay the renewal invoice to keep it; otherwise the store moves to the free Basic plan."
              : "Ask the store owner to renew it; otherwise the store moves to the free Basic plan."}
          {plan.pauses && ` ${describePauses(plan.pauses, "then")}`}
        </p>
        {isOwner && (
          <Button size="sm" className="mt-3" asChild>
            <Link href={`/admin/stores/${storePublicId}/settings/billing`}>
              {plan.renewalDue ? "Pay now" : "View plans"}
            </Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
