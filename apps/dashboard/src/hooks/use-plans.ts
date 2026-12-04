import { useQuery } from "@tanstack/react-query";
import { getPlans } from "@/services/billing.service";
import type { PlanCatalog } from "@/types/subscription";

/**
 * The plan catalog: the plans on sale with their prices and limits, and the
 * features that are live, all as the API enforces them. `undefined` while
 * loading.
 */
export function usePlanCatalog(): PlanCatalog | undefined {
  const { data } = useQuery({
    queryKey: ["plans"],
    queryFn: getPlans,
    staleTime: 60 * 60 * 1000,
    // Built once per fetch, so consumers get the same objects every render.
    select: ({ plans, features }): PlanCatalog => ({
      features,
      plans: plans.map((plan) => {
        const isFree = plan.prices.every((price) => Number(price.unitPrice) === 0);
        return {
          key: plan.key,
          name: plan.name,
          description: plan.description ?? "",
          isPopular: plan.isPopular,
          features: plan.features,
          prices: plan.prices.map((price) => ({
            billingCycle: price.billingCycle,
            unitPrice: Number(price.unitPrice),
          })),
          cta: {
            label: isFree ? "Start for free" : `Get started with ${plan.name}`,
            href: "/signup",
          },
        };
      }),
    }),
  });
  return data;
}

/** The plans on sale, in order. `undefined` while loading. */
export function usePlans() {
  return usePlanCatalog()?.plans;
}
