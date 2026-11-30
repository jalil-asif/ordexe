import React from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Most of one item a shopper can put in the bag: the API's limit per order line. */
export const MAX_CART_QUANTITY = 20;

/** Most of this line the bag takes: the order limit, or the units left when known. */
export const lineMax = (item: { maxQuantity?: number }) =>
  Math.min(MAX_CART_QUANTITY, item.maxQuantity ?? MAX_CART_QUANTITY);

const isLine = (
  item: CartItem,
  storeSlug: string,
  productId: string,
  variantId?: string,
) =>
  item.storeSlug === storeSlug &&
  item.productId === productId &&
  item.variantId === variantId;

export interface CartItem {
  productId: string;
  variantId?: string;
  name: string;
  variantName?: string;
  price: number;
  quantity: number;
  image?: string;
  storeSlug: string;
  /** Units left when it was added, if few (5 or fewer): the line's cap. */
  maxQuantity?: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (storeSlug: string, productId: string, variantId?: string) => void;
  updateQuantity: (
    storeSlug: string,
    productId: string,
    variantId: string | undefined,
    qty: number,
  ) => void;
  clearCart: (storeSlug?: string) => void;
  getTotalItems: (storeSlug: string) => number;
  getTotalPrice: (storeSlug: string) => number;
  getStoreItems: (storeSlug: string) => CartItem[];
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item, qty = 1) => {
        set((state) => {
          const exists = state.items.some((i) =>
            isLine(i, item.storeSlug, item.productId, item.variantId),
          );
          if (exists) {
            return {
              items: state.items.map((i) =>
                isLine(i, item.storeSlug, item.productId, item.variantId)
                  ? {
                      ...i,
                      maxQuantity: item.maxQuantity,
                      quantity: Math.min(lineMax(item), i.quantity + qty),
                    }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.min(lineMax(item), qty) },
            ],
          };
        });
      },
      removeItem: (storeSlug, productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (i) => !isLine(i, storeSlug, productId, variantId),
          ),
        }));
      },
      updateQuantity: (storeSlug, productId, variantId, qty) => {
        if (qty <= 0) {
          get().removeItem(storeSlug, productId, variantId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            isLine(i, storeSlug, productId, variantId)
              ? { ...i, quantity: Math.min(lineMax(i), qty) }
              : i,
          ),
        }));
      },
      clearCart: (storeSlug) => {
        if (!storeSlug) {
          set({ items: [] });
        } else {
          set((state) => ({
            items: state.items.filter((i) => i.storeSlug !== storeSlug),
          }));
        }
      },
      getTotalItems: (storeSlug) => {
        return get()
          .items.filter((i) => i.storeSlug === storeSlug)
          .reduce((acc, curr) => acc + curr.quantity, 0);
      },
      getTotalPrice: (storeSlug) => {
        return get()
          .items.filter((i) => i.storeSlug === storeSlug)
          .reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
      },
      getStoreItems: (storeSlug) => {
        return get().items.filter((i) => i.storeSlug === storeSlug);
      },
    }),
    {
      name: "ordexe-cart-storage",
      // Version 2: products and variants by publicId again. Bags saved
      // earlier hold int ids, which checkout would refuse, so they start empty.
      version: 2,
      migrate: () => ({ items: [] }),
    }
  )
);

/**
 * Whether the bag has been read from this browser's storage. Always false on
 * the server and in the first client render, so hydration matches: the
 * server can't see the bag.
 */
export function useCartHydrated(): boolean {
  return React.useSyncExternalStore(
    (onChange) => useCartStore.persist.onFinishHydration(onChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}

const NO_ITEMS: CartItem[] = [];

/**
 * Memoized Reactive Hooks for React components
 * These prevent Next.js / React 18+ `getSnapshot` infinite loop errors
 * by subscribing only to the stable `state.items` reference.
 * Empty until the bag is read (see `useCartHydrated`).
 */
export function useStoreCartItems(storeSlug: string): CartItem[] {
  const hydrated = useCartHydrated();
  const allItems = useCartStore((state) => state.items);
  return React.useMemo(
    () =>
      hydrated ? allItems.filter((i) => i.storeSlug === storeSlug) : NO_ITEMS,
    [hydrated, allItems, storeSlug]
  );
}

export function useStoreCartTotalItems(storeSlug: string): number {
  const items = useStoreCartItems(storeSlug);
  return React.useMemo(
    () => items.reduce((acc, curr) => acc + curr.quantity, 0),
    [items]
  );
}

export function useStoreCartTotalPrice(storeSlug: string): number {
  const items = useStoreCartItems(storeSlug);
  return React.useMemo(
    () => items.reduce((acc, curr) => acc + curr.price * curr.quantity, 0),
    [items]
  );
}
