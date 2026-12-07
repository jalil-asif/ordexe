import { useAvailability, useCartQuote } from "@ordexe/shared/storefront-api/hooks";
import { isSameLine } from "@ordexe/shared/lib/bag";
import { useStoreCartItems, type CartItem } from "./use-cart-store";

/**
 * The lines of this store's bag that the store can't sell any more. Asking
 * fails open: while the answer is loading, or when it can't be had, no line is
 * named, and placing the order checks again.
 *
 * The bag page asks only which lines are gone (no prices, no quantities, so
 * changing a quantity there asks nothing new). Checkout asks
 * `withQuantities`: the quote the checkout form asks for, so the page and the
 * form share one request.
 */
export function useBagCheck(
  storeSlug: string,
  { withQuantities = false }: { withQuantities?: boolean } = {},
): { isChecking: boolean; gone: CartItem[] } {
  const items = useStoreCartItems(storeSlug);
  // An empty variant id is none, as the form reads it.
  const lines = items.map(({ productId, variantId }) => ({
    productId,
    variantId: variantId || undefined,
  }));
  const availability = useAvailability(storeSlug, lines, {
    enabled: !withQuantities,
  });
  const quote = useCartQuote(
    storeSlug,
    { items: items.map(({ quantity }, i) => ({ ...lines[i]!, quantity })) },
    { enabled: withQuantities },
  );

  const { data, isLoading } = withQuantities ? quote : availability;
  // Only lines still in the bag: after one is removed, the answer for the
  // old bag stays up until the new one arrives.
  const gone = items.filter((item) =>
    data?.unavailable?.some((line) => isSameLine(line, item)),
  );
  return { isChecking: isLoading, gone };
}
