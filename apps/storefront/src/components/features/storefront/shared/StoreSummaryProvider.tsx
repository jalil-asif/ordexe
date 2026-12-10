"use client";

import { createContext, useContext, type ReactNode } from "react";

/** What a store's 404 page needs to introduce the store: its name, logo and colour. */
export interface StoreSummary {
  name: string;
  logo?: string;
  brandColor: string;
}

const StoreSummaryContext = createContext<StoreSummary | null>(null);

/**
 * Provided by the store's layout. A 404 page is drawn in the browser (a server
 * one would be copied into the data of every page), and gets no route params,
 * so this is how it learns the store's name and colour.
 */
export function StoreSummaryProvider({
  value,
  children,
}: {
  value: StoreSummary | null;
  children: ReactNode;
}) {
  return <StoreSummaryContext.Provider value={value}>{children}</StoreSummaryContext.Provider>;
}

/** The store's details; null while the API is down. */
export function useStoreSummary(): StoreSummary | null {
  return useContext(StoreSummaryContext);
}
