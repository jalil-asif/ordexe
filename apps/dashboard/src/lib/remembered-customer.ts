/**
 * The shopper's checkout details, kept in their own browser after an order
 * so the next checkout at the same store fills itself in. Nothing is looked
 * up on the server: a phone number alone must never reveal a name or an
 * address. Storage can be unavailable (private mode, blocked site data), so
 * every access is guarded and failures just mean "nothing remembered".
 */
export interface RememberedCustomer {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
}

import { useSyncExternalStore } from "react";

const key = (storeSlug: string) => `ordexe-customer:${storeSlug}`;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readRaw(storeSlug: string): string | null {
  try {
    return localStorage.getItem(key(storeSlug));
  } catch {
    return null;
  }
}

export function loadRememberedCustomer(
  storeSlug: string,
): RememberedCustomer | null {
  return parse(readRaw(storeSlug));
}

function parse(raw: string | null): RememberedCustomer | null {
  try {
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<RememberedCustomer>;
    if (typeof value.customerName !== "string" || !value.customerName) {
      return null;
    }
    return {
      customerName: value.customerName,
      customerPhone:
        typeof value.customerPhone === "string" ? value.customerPhone : "",
      customerEmail:
        typeof value.customerEmail === "string" ? value.customerEmail : undefined,
      customerAddress:
        typeof value.customerAddress === "string"
          ? value.customerAddress
          : undefined,
    };
  } catch {
    return null;
  }
}

export function saveRememberedCustomer(
  storeSlug: string,
  customer: RememberedCustomer,
): void {
  try {
    localStorage.setItem(key(storeSlug), JSON.stringify(customer));
    notify();
  } catch {
    // Not remembered; checkout still works.
  }
}

export function forgetRememberedCustomer(storeSlug: string): void {
  try {
    localStorage.removeItem(key(storeSlug));
    notify();
  } catch {
    // Nothing to forget.
  }
}

/**
 * The remembered details for this store, or null; always null on the
 * server and in the first client render, so hydration matches.
 */
export function useRememberedCustomer(
  storeSlug: string,
  enabled: boolean,
): RememberedCustomer | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => (enabled ? readRaw(storeSlug) : null),
    () => null,
  );
  // The raw string is a stable snapshot; parse it per render.
  return parse(raw);
}
