"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useStoreBilling } from "@/hooks/use-billing";
import { usePlanCatalog, useUpgradeTarget } from "@/hooks/use-plans";
import { useStoreMemberRole } from "@/hooks/use-team";
import type { PlanChoicePayload } from "@/services/billing.service";
import { useUpgradeDialogStore } from "@/store/use-upgrade-dialog-store";
import { PlanChangeDialog } from "./PlanChangeDialog";
import { PlanPicker } from "./PlanPicker";
import { UPGRADE_COPY } from "./upgrade-copy";

/**
 * Mounted once. Says what the plan doesn't allow in terms of what it would let
 * the store do, then shows the plans, the one that gives it first, each with a
 * button that starts buying it right here.
 */
export function UpgradeDialog() {
  const { request, isOpen, close } = useUpgradeDialogStore();
  const { user } = useAuth();
  const catalog = usePlanCatalog();
  const { data: membership } = useStoreMemberRole(request?.storePublicId ?? "");
  // Billing only picks the cycle shown first, and only the owner buys; staff may not read it (403).
  const { data: billing } = useStoreBilling(isOpen && membership?.isOwner ? request?.storePublicId : undefined);
  // The plan being bought: its dialog takes over when this one closes.
  const [choice, setChoice] = useState<PlanChoicePayload | null>(null);

  const key = request?.feature;
  const feature = catalog?.features.find((item) => item.key === key);
  const plan = user?.stores.find((store) => store.publicId === request?.storePublicId)?.plan;
  const target = useUpgradeTarget(request?.storePublicId, key);

  const copy = key ? UPGRADE_COPY[key] : undefined;
  const Icon = copy?.icon ?? Sparkles;
  const title = request?.title ?? copy?.title ?? (feature ? `Upgrade to use ${feature.name}` : "Upgrade your plan");
  const line =
    request?.message ?? copy?.line ?? (feature ? `${feature.name} isn't included in your current plan.` : "");

  // Only the owner changes the plan; undefined while the role loads.
  const isOwner = membership?.isOwner;
  const storePublicId = request?.storePublicId;
  // A paid store starts on its own cycle.
  const subscription = billing?.subscription;
  const defaultCycle = subscription && !subscription.isFree ? subscription.billingCycle : "monthly";

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[min(56rem,calc(100%-2rem))]">
          <DialogHeader className="flex-row items-start gap-4 pr-8 text-left">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Icon className="size-5" />
            </div>
            <div className="min-w-0 space-y-1.5">
              <DialogTitle className="text-lg">{title}</DialogTitle>
              <DialogDescription>{line}</DialogDescription>
            </div>
          </DialogHeader>

          {catalog ? (
            <PlanPicker
              catalog={catalog}
              currentName={request?.anyPlan ? undefined : plan?.name}
              recommendedKey={target?.key}
              feature={key}
              defaultCycle={defaultCycle}
              onChoose={
                isOwner && storePublicId
                  ? (chosen, billingCycle) => {
                      close();
                      setChoice({ planKey: chosen.key, billingCycle });
                    }
                  : undefined
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-72 rounded-2xl" />
              ))}
            </div>
          )}

          {isOwner === false && (
            <p className="text-sm text-muted-foreground">
              Only the store owner can change the plan. Ask them to upgrade{target ? ` to ${target.name}` : ""}.
            </p>
          )}

          <DialogFooter className="items-center sm:justify-between">
            {isOwner && (
              <p className="text-xs text-muted-foreground">
                You&apos;ll see the exact total, and can add a promo code, before you pay.
              </p>
            )}
            <Button variant="ghost" className="sm:ml-auto" onClick={close}>
              {isOwner === false ? "Got it" : "Not now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Only while a plan is being bought: its hooks ask the API about the store. */}
      {choice && storePublicId && (
        <PlanChangeDialog storePublicId={storePublicId} choice={choice} onClose={() => setChoice(null)} />
      )}
    </>
  );
}
