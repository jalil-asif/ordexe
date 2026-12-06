"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import moment from "moment";
import { toast } from "sonner";
import { CalendarClock, CirclePause, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { useKeepPlan, useOrderLimit, useStoreBilling, useStoreEntitlements } from "@/hooks/use-billing";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { useCan, usePermissions } from "@/hooks/use-permissions";
import { useAuth } from "@/hooks/use-auth";
import { useMakeStoreLive, useStore, useStoreDeletionActions } from "@/hooks/use-stores";
import { toastMutationError } from "@/lib/mutation-errors";
import { formatNumber } from "@ordexe/shared/lib/format";
import {
  daysLeft as daysUntil,
  RENEWAL_DAYS,
  URGENT_DAYS,
} from "@/lib/subscription";
import type { PlanChoicePayload } from "@/services/billing.service";
import type { StoreEntitlements } from "@/types/billing";
import { Banner } from "./Banner";
import { PlanChangeDialog } from "./PlanChangeDialog";
import type { UserStore } from "@/types/user";
import { Permission } from "@/lib/permissions";

/**
 * Shown on every page of a store: deletion, pause or plan-ending notice, in
 * that order, then the order limit's while the store isn't paused.
 */
export function StoreBanners() {
  const { storeId } = useParams<{ storeId: string }>();
  const { store } = useStore(storeId);
  const { user } = useAuth();
  // The plan being paid for again from the renewal banner. It lives here, not
  // in the banner, which goes away as soon as the payment counts.
  const [renewal, setRenewal] = useState<PlanChoicePayload | null>(null);
  const userStore = user?.stores.find((s) => s.publicId === storeId);
  if (!store) return null;
  if (store.deleteAt) return <DeletionBanner storePublicId={storeId} deleteAt={store.deleteAt} />;
  if (userStore?.pausedAt || userStore?.pausesOn) return <PauseBanner store={userStore} />;
  return (
    <>
      <RenewalBanner storePublicId={storeId} onRenew={setRenewal} />
      <OrderLimitBanner storePublicId={storeId} />
      {renewal && <PlanChangeDialog storePublicId={storeId} choice={renewal} onClose={() => setRenewal(null)} />}
    </>
  );
}

/**
 * From 80% of the plan's monthly orders, and whenever orders wait locked (the
 * month before's too): how many.
 */
function OrderLimitBanner({ storePublicId }: { storePublicId: string }) {
  const canManageBilling = useCan(Permission.BILLING_MANAGE);
  const orders = useOrderLimit(storePublicId);
  const showUpgrade = useUpgradePrompt(storePublicId);
  if (!orders) return null;

  const { locked } = orders;
  if (locked === 0 && orders.current < orders.limit * 0.8) return null;
  const limit = formatNumber(orders.limit);
  const resets = moment(orders.resetsOn).format("D MMM");
  const title =
    locked > 0
      ? `${formatNumber(locked)} new ${locked === 1 ? "order is" : "orders are"} waiting. Upgrade to see ${locked === 1 ? "it" : "them"}.`
      : `${formatNumber(orders.current)} of ${limit} orders used this month`;
  const message =
    locked > 0
      ? `Your plan opens ${limit} orders a month. The rest are saved and open when you upgrade.${canManageBilling ? "" : " Ask the store owner to upgrade."}`
      : `Orders after the ${limit}th are locked until you upgrade. It resets ${resets}.${canManageBilling ? "" : " Ask the store owner to upgrade."}`;

  return (
    <Banner
      tone={locked > 0 ? "danger" : "warning"}
      icon={<ShoppingBag />}
      title={title}
      actions={
        canManageBilling && (
          <Button size="sm" variant="outline" onClick={() => showUpgrade({ feature: "max-orders" })}>
            Upgrade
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
  const showUpgrade = useUpgradePrompt(store.publicId);
  const isPaused = Boolean(store.pausedAt);
  const { isOwner } = usePermissions();

  const title = isPaused
    ? "This store is paused"
    : `This store will be paused on ${moment(store.pausesOn).format("D MMM YYYY")}`;
  const message = isOwner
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
        isOwner && (
          <>
            <Button
              size="sm"
              onClick={() =>
                showUpgrade({
                  feature: "multiple-stores",
                  title: "Keep this store live",
                  message: "Your plan allows one store. A plan with multiple stores keeps all your stores live.",
                })
              }
            >
              Upgrade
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
  const { isOwner } = usePermissions();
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

function RenewalBanner({
  storePublicId,
  onRenew,
}: {
  storePublicId: string;
  /** Opens the dialog that pays for the plan again. */
  onRenew: (choice: PlanChoicePayload) => void;
}) {
  const { data } = useStoreEntitlements(storePublicId);
  const canManageBilling = useCan(Permission.BILLING_MANAGE);
  const plan = data?.plan;
  // A paid plan in its last days, renewed or cancelled.
  if (!plan?.endsAt || daysUntil(plan.endsAt) > RENEWAL_DAYS) return null;

  const endsAt = moment(plan.endsAt);
  const daysLeft = daysUntil(plan.endsAt);
  const when = daysLeft === 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;

  let message = "Renew to keep it, or the store moves to Basic.";
  if (plan.offSale) message = "This plan is no longer sold: the store then moves to Basic.";
  else if (!plan.renewalDue) message = "Cancelled: the store then moves to Basic.";
  else if (!canManageBilling) message = "Ask the store owner to renew, or the store moves to Basic.";

  return (
    <Banner
      tone={daysLeft <= URGENT_DAYS ? "danger" : "warning"}
      icon={<CalendarClock />}
      title={`${plan.name} plan ends ${when} (${endsAt.format("D MMM")})`}
      actions={
        canManageBilling && (
          <RenewalActions
            storePublicId={storePublicId}
            plan={plan}
            endsOn={endsAt.format("D MMM")}
            onRenew={onRenew}
          />
        )
      }
    >
      {message}
    </Banner>
  );
}

/**
 * What the owner can do about a plan that is ending without leaving the page:
 * pay for it again, keep a cancelled one, or choose another plan.
 */
function RenewalActions({
  storePublicId,
  plan,
  endsOn,
  onRenew,
}: {
  storePublicId: string;
  plan: StoreEntitlements["plan"];
  endsOn: string;
  onRenew: (choice: PlanChoicePayload) => void;
}) {
  // Only a renewal needs the plan and cycle to pay for again.
  const { data: billing, isPending, refetch } = useStoreBilling(plan.renewalDue ? storePublicId : undefined);
  const keep = useKeepPlan(storePublicId);
  const showUpgrade = useUpgradePrompt(storePublicId);

  // This plan is ending anyway, so every plan may be chosen, cheaper ones too.
  const choosePlan = () =>
    showUpgrade({
      title: "Choose your next plan",
      message: `${plan.name} ends on ${endsOn}, then the store moves to Basic. Pick a plan to keep it going.`,
      anyPlan: true,
    });

  const renew = async () => {
    // The first request may have failed: ask again before giving up.
    const current = billing ?? (await refetch()).data;
    if (!current) {
      toast.error("Couldn't load your plan. Please try again.");
      return;
    }
    const { planKey, billingCycle } = current.subscription;
    onRenew({ planKey, billingCycle });
  };

  if (plan.offSale) {
    return (
      <Button size="sm" onClick={choosePlan}>
        Choose a plan
      </Button>
    );
  }
  // Pay for the plan again, or keep a cancelled one for free; or look at the other plans.
  return (
    <>
      {plan.renewalDue ? (
        <Button size="sm" disabled={isPending} onClick={renew}>
          Renew
        </Button>
      ) : (
        <Button
          size="sm"
          disabled={keep.isPending}
          onClick={() =>
            keep.mutate(undefined, {
              onSuccess: () => toast.success(`You're keeping ${plan.name}`),
              onError: toastMutationError,
            })
          }
        >
          Keep my plan
        </Button>
      )}
      <Button size="sm" variant="outline" onClick={choosePlan}>
        See plans
      </Button>
    </>
  );
}
