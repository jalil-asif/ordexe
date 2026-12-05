import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { cheapestPlanWith } from "@/lib/subscription";
import { getPlans } from "@/services/billing.service";
import type { PlanCatalog, SubscriptionFeatureKey } from "@/types/subscription";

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

/**
 * The plan to name when a store's plan lacks a feature: the cheapest with more
 * of it. `undefined` once the store has the most, while the plans or the user
 * load, and for a plan with no row for the feature (it doesn't restrict it).
 */
export function useUpgradeTarget(storePublicId: string | undefined, feature: SubscriptionFeatureKey | undefined) {
  const { user } = useAuth();
  const plans = usePlans();
  const have = feature
    ? user?.stores.find((store) => store.publicId === storePublicId)?.plan?.features[feature]
    : undefined;
  return feature && plans && have ? cheapestPlanWith(plans, feature, have) : undefined;
}
