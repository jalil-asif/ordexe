import { useQuery } from "@tanstack/react-query";
import { getPlans } from "@/services/billing.service";
import { PLAN_COPY } from "@/data/subscription-plans";
import type { SubscriptionPlan } from "@/types/subscription";

/**
 * The plans with the API's prices and limits, and their pitch from
 * PLAN_COPY; a plan without one isn't shown. `undefined` while loading.
 */
export function usePlans(): SubscriptionPlan[] | undefined {
  const { data } = useQuery({
    queryKey: ["plans"],
    queryFn: getPlans,
    staleTime: 60 * 60 * 1000,
  });
  return data?.flatMap((plan) =>
    PLAN_COPY[plan.key]
      ? [
          {
            ...PLAN_COPY[plan.key],
            key: plan.key,
            name: plan.name,
            features: plan.features,
            prices: plan.prices.map((price) => ({
              billingCycle: price.billingCycle,
              unitPrice: price.unitPrice === null ? null : Number(price.unitPrice),
            })),
          },
        ]
      : [],
  );
}
