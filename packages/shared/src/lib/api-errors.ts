/** Error codes the API sends for plan limits (see `ApiError.code`). */
export const PLAN_LIMIT_REACHED = "PLAN_LIMIT_REACHED";
export const FEATURE_NOT_AVAILABLE = "FEATURE_NOT_AVAILABLE";
/** An order past the plan's monthly limit: it can't be read or changed until the plan is upgraded. */
export const ORDER_LOCKED = "ORDER_LOCKED";
/** Placing an order: a product or variant in it can't be bought any more (gone, hidden, sold out, switched off). */
export const PRODUCT_UNAVAILABLE = "PRODUCT_UNAVAILABLE";

