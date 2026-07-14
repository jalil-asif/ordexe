"use client";

import { createContext, useContext, type PropsWithChildren } from "react";

const StoreDesignContext = createContext<string | null>(null);

interface StoreDesignProviderProps extends PropsWithChildren {
  storeId: string;
}

export function StoreDesignProvider({
  storeId,
  children,
}: StoreDesignProviderProps) {
  return (
    <StoreDesignContext.Provider value={storeId}>
      {children}
    </StoreDesignContext.Provider>
  );
}

export function useDesignStoreId(): string {
  const storeId = useContext(StoreDesignContext);
  if (!storeId) {
    throw new Error(
      "useDesignStoreId must be used inside <StoreDesignProvider> (rendered by WebsiteDesignLayout)",
    );
  }
  return storeId;
}
