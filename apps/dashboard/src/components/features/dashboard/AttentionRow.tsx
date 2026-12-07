"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Clock, Gauge, PackageX } from "lucide-react";
import type { DashboardData } from "@/types/dashboard";
import moment from "moment";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { LOW_STOCK_THRESHOLD, PRODUCT_VISIBILITY } from "@ordexe/shared/types/product";

interface Item {
  key: string;
  icon: LucideIcon;
  title: string;
  detail: string;
  /** The page it opens, or `onClick` for what it does here instead (paying is not a page). */
  href?: string;
  onClick?: () => void;
  tone: "amber" | "red";
}

const CARD =
  "group flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 hover:border-primary/40 hover:bg-primary/5 transition-all";

const TONES = {
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  red: "bg-destructive/10 text-destructive",
};

/** Things to act on now; hidden when there are none. */
export function AttentionRow({
  storePublicId,
  data,
}: {
  storePublicId: string;
  data: DashboardData;
}) {
  const base = `/admin/stores/${storePublicId}`;
  const showUpgrade = useUpgradePrompt(storePublicId);
  const pending = data.openOrders.pending ?? 0;
  const { used, limit, resetsAt, locked } = data.planOrders;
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
  if (data.lowStock.count > 0) {
    items.push({
      key: "stock",
      icon: PackageX,
      title: `${data.lowStock.count} ${data.lowStock.count === 1 ? "item is" : "items are"} running low`,
      detail: `${LOW_STOCK_THRESHOLD} or fewer left in stock`,
      href: `${base}/products?visibility=${PRODUCT_VISIBILITY.LOW_STOCK}&sortBy=stock&sortOrder=ASC`,
      tone: data.lowStock.items.some((i) => i.stock <= 0) ? "red" : "amber",
    });
  }
  if (limit !== null && limit > 0 && (locked > 0 || used / limit >= 0.8)) {
    items.push({
      key: "plan",
      icon: Gauge,
      title:
        locked > 0
          ? `${locked} new ${locked === 1 ? "order is" : "orders are"} waiting`
          : used >= limit
            ? "Monthly order limit reached"
            : `${limit - used} orders left this month`,
      detail:
        locked > 0
          ? "Upgrade to see them"
          : resetsAt
            ? `Orders after the ${limit}th are locked until ${moment(resetsAt).format("D MMM")}`
            : "Orders past the limit are locked",
      onClick: () => showUpgrade({ feature: "max-orders" }),
      tone: locked > 0 || used >= limit ? "red" : "amber",
    });
  }

  if (items.length === 0) return null;

  return (
    <section aria-label="Needs attention" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ key, icon: Icon, title, detail, href, onClick, tone }) => {
        const content = (
          <>
            <div className={`shrink-0 rounded-lg p-2 ${TONES[tone]}`}>
              <Icon className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {title}
              </p>
              <p className="truncate text-xs text-muted-foreground">{detail}</p>
            </div>
          </>
        );
        return href ? (
          <Link key={key} href={href} className={CARD}>
            {content}
          </Link>
        ) : (
          <button key={key} type="button" onClick={onClick} className={`${CARD} text-left`}>
            {content}
          </button>
        );
      })}
    </section>
  );
}
