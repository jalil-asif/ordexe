import { format, differenceInCalendarDays } from "date-fns";
import { Info, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { SUBSCRIPTION_STATUS, type StoreSubscriptionSummary } from "@/types/billing";
import type { SubscriptionPlanKey } from "@/types/subscription";

interface PlanChangeNoticeProps {
  current?: StoreSubscriptionSummary | null;
  planKey: SubscriptionPlanKey;
  planName: string;
}

/**
 * What paying for this plan does to the current paid cycle, as the API
 * applies it: the same plan is added after the current cycle; another plan
 * starts a new cycle on approval and the days left are not carried over.
 */
export function PlanChangeNotice({ current, planKey, planName }: PlanChangeNoticeProps) {
  if (!current || current.isFree || current.status !== SUBSCRIPTION_STATUS.ACTIVE) return null;
  const endsAt = new Date(current.cycleEndsAt);
  const daysLeft = differenceInCalendarDays(endsAt, new Date());
  if (daysLeft <= 0) return null;
  const endDate = format(endsAt, "dd MMM yyyy");

  if (current.planKey === planKey) {
    return (
      <Alert>
        <Info />
        <AlertDescription>
          This renews {planName}: the new period starts when your current one
          ends on {endDate}, so you keep the days you have left.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert>
      <TriangleAlert />
      <AlertTitle>Your {current.planName} days are not carried over</AlertTitle>
      <AlertDescription>
        You have {daysLeft} {daysLeft === 1 ? "day" : "days"} of{" "}
        {current.planName} left (until {endDate}). {planName} starts a new
        period once we approve your payment, and the remaining{" "}
        {current.planName} time ends then. To use it up first, switch closer
        to {endDate}.
      </AlertDescription>
    </Alert>
  );
}
