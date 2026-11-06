"use client";

import { createContext, useContext, type PropsWithChildren } from "react";

const StoreDesignContext = createContext<string | null>(null);

interface StoreDesignProviderProps extends PropsWithChildren {
  storePublicId: string;
}

export function StoreDesignProvider({
  storePublicId,
  children,
}: StoreDesignProviderProps) {
  return (
    <StoreDesignContext.Provider value={storePublicId}>
      {children}
    </StoreDesignContext.Provider>
  );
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
