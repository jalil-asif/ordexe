"use client";

import { Lock } from "lucide-react";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { PlanLockedButton } from "@/components/features/billing/PlanLockedButton";

/** The message and prompt of a locked order: it came after the plan's orders for the month ran out. */
export const LOCKED_ORDER_MESSAGE =
  "This order came after your plan's orders for the month ran out. It is saved, and opens when you upgrade.";

/** What a locked order shows in place of its details, with the way to open it. */
export function LockedOrderCard({ storePublicId }: { storePublicId: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-warning/10 text-warning">
          <Lock className="size-6" />
        </div>
        <p className="text-lg font-semibold">This order is locked</p>
        <p className="max-w-md text-sm text-muted-foreground">{LOCKED_ORDER_MESSAGE}</p>
        <PlanLockedButton
          storePublicId={storePublicId}
          feature="max-orders"
          title="This order is locked"
          message={LOCKED_ORDER_MESSAGE}
          variant="default"
          size="default"
        >
          Upgrade to see this order
        </PlanLockedButton>
      </CardContent>
    </Card>
  );
}
