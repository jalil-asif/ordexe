"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { storefrontPath, type StorefrontBase } from "@ordexe/shared/lib/storefront-path";

const StorefrontBaseContext = createContext<StorefrontBase | null>(null);

/** Provided by the storefront layout from the proxy's request headers. */
export function StorefrontBaseProvider({
  value,
  children,
}: {
  value: StorefrontBase;
  children: ReactNode;
}) {
  return (
    <StorefrontBaseContext.Provider value={value}>{children}</StorefrontBaseContext.Provider>
  );
}

export function useStorefrontBase(): StorefrontBase {
  const value = useContext(StorefrontBaseContext);
  if (!value) {
    throw new Error("useStorefrontBase must be used inside StorefrontBaseProvider");
  }
  return value;
}

/** Builds in-store links that work on store hosts and on the app host. */
export function useStorefrontPath(): (path?: string) => string {
  const base = useStorefrontBase();
  return useCallback((path = "/") => storefrontPath(base, path), [base]);
}
