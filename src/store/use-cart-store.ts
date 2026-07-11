import React from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  variantId?: string;
  name: string;
  variantName?: string;
  price: number;
  quantity: number;
  image?: string;
  storeSlug: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, variantId: string | undefined, qty: number) => void;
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
          const existingIdx = state.items.findIndex(
            (i) =>
              i.productId === item.productId &&
              i.variantId === item.variantId &&
              i.storeSlug === item.storeSlug
          );

          if (existingIdx > -1) {
            const updated = [...state.items];
            updated[existingIdx].quantity += qty;
            return { items: updated };
          }

          return { items: [...state.items, { ...item, quantity: qty }] };
        });
      },
      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        }));
      },
      updateQuantity: (productId, variantId, qty) => {
        if (qty <= 0) {
          get().removeItem(productId, variantId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variantId === variantId
              ? { ...i, quantity: qty }
              : i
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
    }
  )
);

/**
 * Memoized Reactive Hooks for React components
 * These prevent Next.js / React 18+ `getSnapshot` infinite loop errors
 * by subscribing only to the stable `state.items` reference.
 */
export function useStoreCartItems(storeSlug: string): CartItem[] {
  const allItems = useCartStore((state) => state.items);
  return React.useMemo(
    () => allItems.filter((i) => i.storeSlug === storeSlug),
    [allItems, storeSlug]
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
