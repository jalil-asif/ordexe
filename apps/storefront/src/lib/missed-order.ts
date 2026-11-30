import { useEffect } from "react";
import { recordMissedOrder } from "@ordexe/shared/storefront-api/public";
import type { CartItem } from "@/store/use-cart-store";

const key = (storeSlug: string) => `ordexe:missed-order:${storeSlug}`;
/** Bags being sent now: React runs effects twice in development. */
const sending = new Set<string>();

/**
 * Tells the store about a bag it couldn't take while its orders are paused,
 * once per bag per tab: the bag page and checkout may both show it, and
 * reloads don't count again. Marked as told only once the API took it, so a
 * refused try (a rate limit, no connection) is tried again next time.
 */
export function useRecordMissedOrder(
  storeSlug: string,
  items: Pick<CartItem, "productId" | "variantId" | "quantity">[],
  active: boolean,
) {
  const bag = items
    .map((item) => `${item.productId}:${item.variantId ?? ""}:${item.quantity}`)
    .sort()
    .join(",");

  useEffect(() => {
    if (!active || !bag) return;
    const id = `${storeSlug}|${bag}`;
    if (sending.has(id) || readTold(storeSlug) === bag) return;

    sending.add(id);
    const lines = bag.split(",").map((line) => {
      const [productId, variantId, quantity] = line.split(":");
      return { productId, variantId: variantId || undefined, quantity: Number(quantity) };
    });
    recordMissedOrder(storeSlug, lines)
      .then(() => saveTold(storeSlug, bag))
      .catch(() => undefined)
      .finally(() => sending.delete(id));
  }, [storeSlug, bag, active]);
}

// Storage can be unavailable (private mode): then every visit counts.
function readTold(storeSlug: string): string | null {
  try {
    return sessionStorage.getItem(key(storeSlug));
  } catch {
    return null;
  }
}

function saveTold(storeSlug: string, bag: string) {
  try {
    sessionStorage.setItem(key(storeSlug), bag);
  } catch {
    // Nothing to keep it in.
  }
}
