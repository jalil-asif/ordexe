"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import moment from "moment";
import { toast } from "sonner";
import { CalendarClock, CirclePause, ShoppingBag, Trash2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { useOrderLimit, useStoreEntitlements } from "@/hooks/use-billing";
import { useStoreAccess } from "@/hooks/use-store-access";
import { useAuth } from "@/hooks/use-auth";
import { useMakeStoreLive, useStore, useStoreDeletionActions } from "@/hooks/use-stores";
import { toastMutationError } from "@/lib/mutation-errors";
import { formatMoney, formatNumber } from "@ordexe/shared/lib/format";
import {
  daysLeft as daysUntil,
  ordersFullMessage,
  RENEWAL_DAYS,
  URGENT_DAYS,
} from "@/lib/subscription";
import { DowngradeChanges } from "./DowngradeChanges";
import type { UserStore } from "@/types/user";

/**
 * Shown on every page of a store: deletion, pause or plan-ending notice, in
 * that order, then the order cap's while the store isn't paused.
 */
export function StoreBanners() {
  const { storeId } = useParams<{ storeId: string }>();
  const { store } = useStore(storeId);
  const { user } = useAuth();
  const userStore = user?.stores.find((s) => s.publicId === storeId);
  if (!store) return null;
  if (store.deleteAt) return <DeletionBanner storePublicId={storeId} deleteAt={store.deleteAt} />;
  if (userStore?.pausedAt || userStore?.pausesOn) return <PauseBanner store={userStore} />;
  return (
    <>
      <RenewalBanner storePublicId={storeId} />
      <OrderLimitBanner storePublicId={storeId} currency={store.meta?.currency} />
    </>
  );
}

/** From 80% of the plan's monthly orders: at 100% the storefront stops taking them. */
function OrderLimitBanner({ storePublicId, currency }: { storePublicId: string; currency?: string }) {
  const { isOwner } = useStoreAccess(storePublicId);
  const orders = useOrderLimit(storePublicId);
  if (!orders || orders.current < orders.limit * 0.8) return null;

  const { full, missed } = orders;
  const limit = formatNumber(orders.limit);
  // What the pause has cost so far: shoppers who reached checkout since.
  const turnedAway =
    missed && missed.count > 0
      ? `${formatNumber(missed.count)} shopper${missed.count === 1 ? "" : "s"} tried to order ${formatMoney(missed.value, currency)} since then`
      : null;
  const title = !full
    ? `${formatNumber(orders.current)} of ${limit} orders used this month`
    : turnedAway
      ? `New orders are paused: ${turnedAway}`
      : "New orders are paused";
  const message = full
    ? ordersFullMessage(orders.limit, orders.resetsOn)
    : `At ${limit}, new orders, from the storefront or the dashboard, are paused until ${moment(orders.resetsOn).format("D MMM YYYY")}.`;

  return (
    <Alert variant={full ? "destructive" : "warning"} className="mb-6 print:hidden">
      <ShoppingBag />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>
          {message}
          {isOwner
            ? ` Upgrade for unlimited orders${turnedAway ? ", so shoppers can check out again" : ""}.`
            : " Ask the store owner to upgrade for unlimited orders."}
        </p>
        {isOwner && (
          <Button size="sm" className="mt-3" asChild>
            <Link href={`/admin/stores/${storePublicId}/settings/billing`}>Upgrade</Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

function PauseBanner({ store }: { store: UserStore }) {
  const makeLive = useMakeStoreLive(store.publicId);
  const isPaused = Boolean(store.pausedAt);

  const title = isPaused
    ? "This store is paused"
    : `This store will be paused on ${moment(store.pausesOn).format("D MMM YYYY, h:mm A")}`;

  const message = isPaused
    ? "Your plan allows only one store, so its storefront is offline and the dashboard is read-only."
    : "Your plan allows only one store. On that day its storefront goes offline and the dashboard becomes read-only.";

  const handleKeepStore = () => {
    makeLive.mutate(undefined, {
      onSuccess: () => toast.success("This store is live. Your other store is paused instead."),
      onError: toastMutationError,
    });
  };

  return (
    <Alert variant={isPaused ? "destructive" : "warning"} className="mb-6">
      <CirclePause />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>
          {message}
          {store.isOwner
            ? " Upgrade to keep all your stores, or keep this one instead of the other."
            : " Only the store owner can change this."}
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
              onClick={handleKeepStore}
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
  // A paid plan in its last days, renewed or cancelled.
  if (!plan?.endsAt || daysUntil(plan.endsAt) > RENEWAL_DAYS) return null;

  const endsAt = moment(plan.endsAt);
  const daysLeft = daysUntil(plan.endsAt);
  const when = daysLeft === 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;

  let message = "Pay the renewal invoice to keep it; otherwise the store moves to the free Basic plan.";
  if (!plan.renewalDue) {
    message = "It was cancelled, so the store then moves to the free Basic plan.";
  } else if (!isOwner) {
    message = "Ask the store owner to renew it; otherwise the store moves to the free Basic plan.";
  }

  return (
    <Alert variant={daysLeft <= URGENT_DAYS ? "destructive" : "warning"} className="mb-6 print:hidden">
      <CalendarClock />
      <AlertTitle>
        Your {plan.name} plan ends {when}, on {endsAt.format("D MMM YYYY, h:mm A")}
      </AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        <DowngradeChanges storePublicId={storePublicId} pauses={plan.pauses} when="then" className="mt-1" />
        {isOwner && (
          <Button size="sm" className="mt-3" asChild>
            <Link href={`/admin/stores/${storePublicId}/settings/billing`}>
              {plan.renewalDue ? "Go to billing page" : "View plans"}
            </Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
