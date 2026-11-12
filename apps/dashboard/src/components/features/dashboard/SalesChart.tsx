"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import { cn } from "@ordexe/ui/lib/utils";
import { formatMoney, formatNumber } from "@ordexe/shared/lib/format";
import type { DashboardData } from "@/types/dashboard";
import { shortDay, weekday } from "./dashboard-format";

/** Daily revenue as bars; hovering or tapping a bar shows that day. */
export function SalesChart({ data }: { data: DashboardData }) {
  const { daily, currency, days, itemsSold } = data;
  const [active, setActive] = useState<number | null>(null);

  const max = Math.max(...daily.map((d) => d.revenue), 0);
  const hasSales = max > 0;
  const shown = active !== null ? daily[active] : null;

  // A few labels under the bars: every day for a week, else a handful.
  const labelEvery = days <= 7 ? 1 : days <= 30 ? 7 : 15;
  const labelFor = (i: number) => {
    const fromEnd = daily.length - 1 - i;
    if (fromEnd % labelEvery !== 0) return null;
    return days <= 7 ? weekday(daily[i].date) : shortDay(daily[i].date);
  };

  return (
    <Card className="md:col-span-2 gap-4">
      <CardHeader>
        <CardTitle>Sales</CardTitle>
        <p className="text-sm text-muted-foreground">
          {shown ? (
            <>
              <span className="font-medium text-foreground">
                {shortDay(shown.date)}
              </span>
              {" · "}
              {formatMoney(shown.revenue, currency)}
              {" · "}
              {shown.orders} {shown.orders === 1 ? "order" : "orders"}
            </>
          ) : (
            <>
              {shortDay(data.from)} – {shortDay(data.to)} ·{" "}
              {formatNumber(itemsSold)}{" "}
              {itemsSold === 1 ? "item" : "items"} sold
            </>
          )}
        </p>
      </CardHeader>
      <CardContent>
        {hasSales ? (
          <div onMouseLeave={() => setActive(null)}>
            <div
              className="flex h-44 items-end gap-[2px] sm:gap-1"
              role="img"
              aria-label={`Daily revenue, ${shortDay(data.from)} to ${shortDay(data.to)}`}
            >
              {daily.map((day, i) => (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  aria-label={`${shortDay(day.date)}: ${formatMoney(day.revenue, currency)}, ${day.orders} orders`}
                  className="group relative flex h-full flex-1 items-end focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      "w-full rounded-t-sm transition-colors",
                      day.revenue > 0
                        ? active === i
                          ? "bg-primary"
                          : "bg-primary/60 group-hover:bg-primary"
                        : "bg-muted",
                    )}
                    style={{
                      height:
                        day.revenue > 0
                          ? `${Math.max((day.revenue / max) * 100, 3)}%`
                          : "2px",
                    }}
                  />
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-[2px] sm:gap-1 text-[10px] text-muted-foreground">
              {daily.map((day, i) => (
                <span
                  key={day.date}
                  className="flex-1 text-center whitespace-nowrap overflow-visible"
                >
                  {labelFor(i)}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border text-center">
            <p className="text-sm font-medium text-foreground">
              No sales in the last {days} days
            </p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Share your store link on WhatsApp or Facebook; orders show up
              here as they come in.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
