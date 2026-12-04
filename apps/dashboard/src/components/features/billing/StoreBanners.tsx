"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import moment from "moment";
import { toast } from "sonner";
import { CalendarClock, CirclePause, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { useOrderLimit, useStoreEntitlements } from "@/hooks/use-billing";
import { useStoreAccess } from "@/hooks/use-store-access";
import { useAuth } from "@/hooks/use-auth";
import { useMakeStoreLive, useStore, useStoreDeletionActions } from "@/hooks/use-stores";
import { toastMutationError } from "@/lib/mutation-errors";
import { formatMoney, formatNumber } from "@ordexe/shared/lib/format";
import {
  daysLeft as daysUntil,
  RENEWAL_DAYS,
  URGENT_DAYS,
} from "@/lib/subscription";
import { Banner } from "./Banner";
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
  const resets = moment(orders.resetsOn).format("D MMM");
  const lost =
    missed && missed.count > 0
      ? `${formatNumber(missed.count)} shopper${missed.count === 1 ? "" : "s"} tried to order ${formatMoney(missed.value, currency)}`
      : null;
  const title = full
    ? `New orders are paused${lost ? `: ${lost}` : ""}`
    : `${formatNumber(orders.current)} of ${limit} orders used this month`;
  const message = full
    ? `Resets ${resets}.${isOwner ? "" : " Ask the store owner to upgrade."}`
    : `New orders pause at ${limit}, until ${resets}.${isOwner ? "" : " Ask the store owner to upgrade."}`;

  return (
    <Banner
      tone={full ? "danger" : "warning"}
      icon={<ShoppingBag />}
      title={title}
      actions={
        isOwner && (
          <Button size="sm" asChild>
            <Link href={`/admin/stores/${storePublicId}/settings/billing`}>Upgrade</Link>
          </Button>
        )
      }
    >
      {message}
    </Banner>
  );
}

function PauseBanner({ store }: { store: UserStore }) {
  const makeLive = useMakeStoreLive(store.publicId);
  const isPaused = Boolean(store.pausedAt);

  const title = isPaused
    ? "This store is paused"
    : `This store will be paused on ${moment(store.pausesOn).format("D MMM YYYY")}`;
  const message = store.isOwner
    ? "Your plan allows one store."
    : "Your plan allows one store. Only the owner can change this.";

  const handleKeepStore = () => {
    makeLive.mutate(undefined, {
      onSuccess: () => toast.success("This store is live. Your other store is paused instead."),
      onError: toastMutationError,
    });
  };

  return (
    <Banner
      tone={isPaused ? "danger" : "warning"}
      icon={<CirclePause />}
      title={title}
      actions={
        store.isOwner && (
          <>
            <Button size="sm" asChild>
              <Link href={`/admin/stores/${store.publicId}/settings/billing`}>Upgrade</Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={makeLive.isPending}
              onClick={handleKeepStore}
            >
              Keep this one
            </Button>
          </>
        )
      }
    >
      {message}
    </Banner>
  );
}

function DeletionBanner({ storePublicId, deleteAt }: { storePublicId: string; deleteAt: string }) {
  const { isOwner } = useStoreAccess(storePublicId);
  const { undo } = useStoreDeletionActions(storePublicId);

  return (
    <Banner
      tone="danger"
      icon={<Trash2 />}
      title={`This store will be deleted on ${moment(deleteAt).format("D MMM YYYY")}`}
      actions={
        isOwner && (
          <Button
            size="sm"
            variant="outline"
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
        )
      }
    >
      {isOwner ? "Everything in it goes for good." : "Everything in it goes for good. Only the owner can undo this."}
    </Banner>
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

  let message = "Renew to keep it, or the store moves to Basic.";
  if (plan.offSale) message = "This plan is no longer sold: the store then moves to Basic.";
  else if (!plan.renewalDue) message = "Cancelled: the store then moves to Basic.";
  else if (!isOwner) message = "Ask the store owner to renew, or the store moves to Basic.";

  return (
    <Banner
      tone={daysLeft <= URGENT_DAYS ? "danger" : "warning"}
      icon={<CalendarClock />}
      title={`${plan.name} plan ends ${when} (${endsAt.format("D MMM")})`}
      actions={
        isOwner && (
          <Button size="sm" asChild>
            <Link href={`/admin/stores/${storePublicId}/settings/billing`}>
              {plan.renewalDue ? "Renew" : "View plans"}
            </Link>
          </Button>
        )
      }
    >
      {message}
    </Banner>
  );
}
