"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Clock, Gauge, PackageX, Wallet } from "lucide-react";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { DashboardData } from "@/types/dashboard";

interface Item {
  key: string;
  icon: LucideIcon;
  title: string;
  detail: string;
  href: string;
  tone: "amber" | "red";
}

const TONES = {
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  red: "bg-destructive/10 text-destructive",
};

/** Things to act on now; hidden when there are none. */
export function AttentionRow({
  storeId,
  data,
}: {
  storeId: string;
  data: DashboardData;
}) {
  const base = `/admin/stores/${storeId}`;
  const pending = data.openOrders.pending ?? 0;
  const { used, limit } = data.planOrders;
  const items: Item[] = [];

  if (pending > 0) {
    items.push({
      key: "pending",
      icon: Clock,
      title: `${pending} new ${pending === 1 ? "order" : "orders"} to confirm`,
      detail: "Waiting for you to confirm",
      href: `${base}/orders?status=pending`,
      tone: "amber",
    });
  }
  if (data.awaitingPayment.orders > 0) {
    items.push({
      key: "unpaid",
      icon: Wallet,
      title: `${formatMoney(data.awaitingPayment.amount, data.currency)} not collected yet`,
      detail: `${data.awaitingPayment.orders} unpaid ${data.awaitingPayment.orders === 1 ? "order" : "orders"}`,
      href: `${base}/orders?paymentStatus=unpaid`,
      tone: "amber",
    });
  }
  if (data.lowStock.count > 0) {
    items.push({
      key: "stock",
      icon: PackageX,
      title: `${data.lowStock.count} ${data.lowStock.count === 1 ? "item is" : "items are"} running low`,
      detail: "5 or fewer left in stock",
      href: `${base}/products`,
      tone: data.lowStock.items.some((i) => i.stock <= 0) ? "red" : "amber",
    });
  }
  if (limit !== null && limit > 0 && used / limit >= 0.8) {
    items.push({
      key: "plan",
      icon: Gauge,
      title:
        used >= limit
          ? "Monthly order limit reached"
          : `${limit - used} orders left this month`,
      detail: "The limit resets at the start of next month",
      href: `${base}/settings/billing`,
      tone: used >= limit ? "red" : "amber",
    });
  }

  if (items.length === 0) return null;

  return (
    <section aria-label="Needs attention" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ key, icon: Icon, title, detail, href, tone }) => (
        <Link
          key={key}
          href={href}
          className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 hover:border-primary/40 hover:bg-primary/5 transition-all"
        >
          <div className={`shrink-0 rounded-lg p-2 ${TONES[tone]}`}>
            <Icon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {title}
            </p>
            <p className="truncate text-xs text-muted-foreground">{detail}</p>
          </div>
        </Link>
      ))}
    </section>
  );
}
