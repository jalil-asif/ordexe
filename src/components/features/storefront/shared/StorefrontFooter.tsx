"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { usePublicLanding } from "@/hooks/use-storefront";
import { Skeleton } from "@/components/ui/skeleton";
import type { StoreAppearance } from "@/types/storefront";
import { StoreSocialLinks } from "./StoreSocialLinks";

interface StorefrontFooterProps {
  storeSlug: string;
  store?: StoreAppearance;
}

export function StorefrontFooter({
  storeSlug,
  store: propStore,
}: StorefrontFooterProps) {
  const pathname = usePathname();
  const isCartPage = Boolean(pathname?.endsWith("/cart"));

  const { store: fetchedStore, isLoading } = usePublicLanding(storeSlug, {
    enabled: !propStore && !isCartPage,
  });

  if (isCartPage) {
    return null;
  }

  const store = propStore || fetchedStore;

  if (!store) {
    if (isLoading) {
      return (
        <footer className="border-t border-border py-6 mt-auto bg-subtle/20 text-center text-xs text-muted-foreground space-y-2">
          <Skeleton className="h-4 w-32 mx-auto" />
          <Skeleton className="h-3 w-48 mx-auto" />
        </footer>
      );
    }
    return null;
  }

  return (
    <footer className="border-t border-border py-6 mt-auto bg-subtle/20 text-center text-xs text-muted-foreground space-y-3">
      <StoreSocialLinks
        communities={store.meta?.communities}
        storeName={store.name}
      />
      <p className="font-semibold text-foreground">
        &copy; {new Date().getFullYear()} - {store.name}
      </p>
      {store.showPoweredBy !== false && (
        <p className="opacity-80">Powered by Ordexe</p>
      )}
    </footer>
  );
}
