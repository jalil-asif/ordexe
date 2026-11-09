import moment from "moment";
import { Badge } from "@ordexe/ui/components/badge";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { formatBillingCycle } from "@/lib/subscription";
import {
  SUBSCRIPTION_STATUS_COLORS,
  type StoreSubscriptionSummary,
} from "@/types/billing";

interface CurrentPlanCardProps {
  subscription: StoreSubscriptionSummary;
}

export function CurrentPlanCard({ subscription }: CurrentPlanCardProps) {
  const rows: [string, string][] = subscription.isFree
    ? [["Price", "Free"]]
    : [
        ["Billing cycle", formatBillingCycle(subscription.billingCycle)],
        ["Active until", moment(subscription.cycleEndsAt).format("DD MMM YYYY")],
      ];

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-5 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">Current plan</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {subscription.isFree
                ? "Free forever."
                : "Active until the date below, then your store moves back to Basic."}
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
        </div>
      </CardContent>
    </Card>
  );
}
