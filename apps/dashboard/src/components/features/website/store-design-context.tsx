"use client";

import { createContext, useContext, type PropsWithChildren } from "react";

const StoreDesignContext = createContext<string | null>(null);

/** Gives the website's pages their store. */
export function StoreDesignProvider({
  storePublicId,
  children,
}: PropsWithChildren<{ storePublicId: string }>) {
  return <StoreDesignContext.Provider value={storePublicId}>{children}</StoreDesignContext.Provider>;
}

export function useDesignStorePublicId(): string {
  const storePublicId = useContext(StoreDesignContext);
  if (!storePublicId) {
    throw new Error(
      "useDesignStorePublicId must be used inside <StoreDesignProvider> (rendered by WebsiteDesignLayout)",
    );
  }
  return storePublicId;
}
