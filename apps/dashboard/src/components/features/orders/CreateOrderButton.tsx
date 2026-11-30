"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { PlanLockedButton } from "@/components/features/billing/PlanLockedButton";
import { useOrderLimit } from "@/hooks/use-billing";
import { ordersFullMessage } from "@/lib/subscription";

interface CreateOrderButtonProps {
  storePublicId: string;
  size?: "sm" | "default";
  className?: string;
}

/** "Create order", locked once the plan's orders for the month are used up. */
export function CreateOrderButton({ storePublicId, size = "default", className }: CreateOrderButtonProps) {
  const orders = useOrderLimit(storePublicId);

  if (orders?.full) {
    return (
      <PlanLockedButton
        storePublicId={storePublicId}
        title="Plan limit reached"
        message={`${ordersFullMessage(orders.limit, orders.resetsOn)} Upgrade for unlimited orders.`}
        className={className}
      >
        <span>Create order</span>
      </PlanLockedButton>
    );
  }

  return (
    <Button size={size} asChild className={className}>
      <Link href={`/admin/stores/${storePublicId}/orders/new`}>
        <Plus className="size-4" />
        <span>Create order</span>
      </Link>
    </Button>
  );
}
