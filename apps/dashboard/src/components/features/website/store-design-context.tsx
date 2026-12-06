"use client";

import { createContext, useContext, useMemo, type PropsWithChildren } from "react";

interface StoreDesign {
  storePublicId: string;
  /** The owner and admins change the website; everyone else only looks. */
  canEdit: boolean;
}

const StoreDesignContext = createContext<StoreDesign | null>(null);

interface StoreDesignProviderProps extends PropsWithChildren {
  storePublicId: string;
  canEdit: boolean;
}

export function StoreDesignProvider({
  storePublicId,
  canEdit,
  children,
}: StoreDesignProviderProps) {
  // The same object until one of the two changes, so the memoized cards don't redraw for nothing.
  const value = useMemo(() => ({ storePublicId, canEdit }), [storePublicId, canEdit]);
  return (
    <StoreDesignContext.Provider value={value}>
      {children}
    </StoreDesignContext.Provider>
  );
}

export function useDesignStorePublicId(): string {
  const design = useContext(StoreDesignContext);
  if (!design) {
    throw new Error(
      "useDesignStorePublicId must be used inside <StoreDesignProvider> (rendered by WebsiteDesignLayout)",
    );
  }
  return design.storePublicId;
}

/** Whether this viewer may change the website. False for anyone who only looks, and until that is known. */
export function useCanEditWebsite(): boolean {
  return useContext(StoreDesignContext)?.canEdit ?? false;
}
