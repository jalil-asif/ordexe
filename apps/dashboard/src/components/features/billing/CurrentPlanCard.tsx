import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { formatAmount, formatBillingCycle } from "@/lib/subscription";
import {
  SUBSCRIPTION_STATUS_COLORS,
  type StoreSubscriptionSummary,
} from "@/types/billing";

interface CurrentPlanCardProps {
  subscription: StoreSubscriptionSummary;
}

export function CurrentPlanCard({ subscription }: CurrentPlanCardProps) {
  const isEnterprise = subscription.planKey === "enterprise";

  const rows: [string, string][] = subscription.isFree
    ? [["Price", "Free"]]
    : [
        ["Billing cycle", formatBillingCycle(subscription.billingCycle)],
        ["Price", formatAmount(subscription.unitPrice)],
        ["Active until", format(new Date(subscription.cycleEndsAt), "dd MMM yyyy")],
      ];

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-5 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">Current plan</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {subscription.isFree
                ? "Free forever. Paid plans are coming soon."
                : "Your plan stays active until the date below."}
            </p>
          </div>
          <Badge
            variant={SUBSCRIPTION_STATUS_COLORS[subscription.status]}
            className="capitalize"
          >
            {subscription.status}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-3">
            <p className="text-2xl font-semibold tracking-tight">
              {subscription.planName}
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
              {rows.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {isEnterprise ? (
            <Button variant="outline" asChild>
              <Link href="/contact">Contact your account manager</Link>
            </Button>
          ) : (
            // Paid plans can't be bought yet.
            <Button disabled>Upgrade: coming soon</Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
