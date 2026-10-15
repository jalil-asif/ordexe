import { ApiError } from "@/lib/https";
import { SUBSCRIPTION_FEATURES } from "@/data/subscription-plans";
import {
  FEATURE_NOT_AVAILABLE,
  PLAN_LIMIT_REACHED,
  type PlanLimitErrorDetails,
} from "@/types/billing";
import type { SubscriptionFeatureKey } from "@/types/subscription";

export function isPlanLimitError(error: unknown): boolean {
  return error instanceof ApiError && error.code === PLAN_LIMIT_REACHED;
}

/**
 * Reads the structured details of a PLAN_LIMIT_REACHED error. They come
 * through the raw payload because `ApiError.details` is typed as a list of
 * field errors.
 */
export function getPlanLimitDetails(
  error: unknown,
): PlanLimitErrorDetails | null {
  if (!(error instanceof ApiError) || !isPlanLimitError(error)) return null;
  const details = error.data?.details as unknown;
  if (
    details &&
    typeof details === "object" &&
    "feature" in details &&
    "limit" in details &&
    "current" in details
  ) {
    return details as PlanLimitErrorDetails;
  }
  return null;
}

/** e.g. "Your plan includes 1 staff account and you're using 1." */
export function formatPlanLimitMessage(details: PlanLimitErrorDetails): string {
  const feature = SUBSCRIPTION_FEATURES.find((f) => f.key === details.feature);

  if (!feature || feature.type !== "count") {
    return `${feature?.name ?? "This feature"} isn't included in your current plan.`;
  }

  const unit =
    details.limit === 1 ? feature.unit.singular : feature.unit.plural;
  return `Your plan includes ${details.limit} ${unit} and you're using ${details.current}.`;
}

/** The feature a FEATURE_NOT_AVAILABLE error refers to, or null. */
export function getUnavailableFeature(
  error: unknown,
): SubscriptionFeatureKey | null {
  if (!(error instanceof ApiError) || error.code !== FEATURE_NOT_AVAILABLE) {
    return null;
  }
  const details = error.data?.details as { feature?: unknown } | undefined;
  return typeof details?.feature === "string"
    ? (details.feature as SubscriptionFeatureKey)
    : null;
}

/** e.g. "CSV import & export isn't included in your current plan." */
export function formatFeatureUnavailableMessage(
  feature: SubscriptionFeatureKey,
): string {
  const name =
    SUBSCRIPTION_FEATURES.find((f) => f.key === feature)?.name ?? "This feature";
  return `${name} isn't included in your current plan.`;
}
