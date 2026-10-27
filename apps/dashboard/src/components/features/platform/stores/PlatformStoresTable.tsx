"use client";

import { format } from "date-fns";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { formatBillingCycle } from "@/lib/subscription";
import type { PlatformStore } from "@/types/billing";

interface PlatformStoresTableProps {
  stores: PlatformStore[];
  isLoading: boolean;
  onChangePlan: (store: PlatformStore) => void;
}

function PlanSummary({ store }: { store: PlatformStore }) {
  const subscription = store.subscription;
  if (!subscription) {
    return <span className="text-muted-foreground">No plan</span>;
  }
  return (
    <div>
      <Badge variant={subscription.isFree ? "secondary" : "default"}>
        {subscription.planName}
      </Badge>
      {!subscription.isFree && (
        <p className="text-xs text-muted-foreground mt-1">
          {formatBillingCycle(subscription.billingCycle)} · until{" "}
          {format(new Date(subscription.cycleEndsAt), "dd MMM yyyy")}
        </p>
      )}
    </div>
  );
}

export function PlatformStoresTable({
  stores,
  isLoading,
  onChangePlan,
}: PlatformStoresTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading stores...
      </div>
    );
  }

  if (stores.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">No stores found.</div>
    );
  }

  return (
    <>
      {/* Mobile */}
      <ul className="md:hidden divide-y divide-border">
        {stores.map((store) => (
          <li key={store.id} className="p-4 space-y-2">
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{store.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                /{store.slug}
                {store.owner && ` · ${store.owner.email}`}
              </p>
            </div>
            <div className="flex items-end justify-between gap-3">
              <PlanSummary store={store} />
              <Button size="sm" variant="outline" onClick={() => onChangePlan(store)}>
                Change plan
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead className="pl-4">Store</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stores.map((store) => (
              <TableRow key={store.id} className="border-border">
                <TableCell className="pl-4">
                  <p className="font-medium">{store.name}</p>
                  <p className="text-xs text-muted-foreground">/{store.slug}</p>
                </TableCell>
                <TableCell>
                  {store.owner ? (
                    <>
                      <p>{store.owner.name}</p>
                      <p className="text-xs text-muted-foreground">{store.owner.email}</p>
                    </>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  <PlanSummary store={store} />
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">
                  {format(new Date(store.createdAt), "dd MMM yyyy")}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <Button size="sm" variant="outline" onClick={() => onChangePlan(store)}>
                    Change plan
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
