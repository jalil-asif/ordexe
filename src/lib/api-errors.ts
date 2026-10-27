import { ApiError } from "@/lib/https";

/** Error codes the API sends for plan limits (see `ApiError.code`). */
export const PLAN_LIMIT_REACHED = "PLAN_LIMIT_REACHED";
export const FEATURE_NOT_AVAILABLE = "FEATURE_NOT_AVAILABLE";

export function isPlanLimitError(error: unknown): boolean {
  return error instanceof ApiError && error.code === PLAN_LIMIT_REACHED;
}
