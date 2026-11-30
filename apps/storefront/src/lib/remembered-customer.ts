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
import { toE164 } from "@ordexe/shared/lib/phone";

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
      // Saved before numbers carried their country code: 01712... then.
      customerPhone:
        typeof value.customerPhone === "string"
          ? (toE164(value.customerPhone) ?? "")
          : "",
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

const draftKey = (storeSlug: string) => `ordexe-checkout-draft:${storeSlug}`;

/**
 * What the shopper has typed at checkout but not yet ordered, so going back
 * to the bag and returning keeps it. This tab only: gone when it closes.
 */
export function loadCheckoutDraft(storeSlug: string): Record<string, string> {
  try {
    const value: unknown = JSON.parse(
      sessionStorage.getItem(draftKey(storeSlug)) ?? "{}",
    );
    return value && typeof value === "object"
      ? (value as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

export function saveCheckoutDraft(storeSlug: string, values: object): void {
  try {
    sessionStorage.setItem(draftKey(storeSlug), JSON.stringify(values));
  } catch {
    // No draft; checkout still works.
  }
}

export function clearCheckoutDraft(storeSlug: string): void {
  try {
    sessionStorage.removeItem(draftKey(storeSlug));
  } catch {
    // Nothing to clear.
  }
}
