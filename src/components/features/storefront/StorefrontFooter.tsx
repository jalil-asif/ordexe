"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getPublicLandingData } from "@/services/storefront.service";
import { Skeleton } from "@/components/ui/skeleton";
import type { StoreAppearance } from "@/types/storefront";

interface StorefrontFooterProps {
  storeSlug: string;
  store?: StoreAppearance;
}

export function StorefrontFooter({
  storeSlug,
  store: propStore,
}: StorefrontFooterProps) {
  const pathname = usePathname();
  const isCartPage = Boolean(
    pathname?.endsWith("/cart") || pathname?.includes("/cart"),
  );

  const { data, isLoading } = useQuery({
    queryKey: ["public-landing", storeSlug],
    queryFn: () => getPublicLandingData(storeSlug),
    staleTime: 60 * 1000,
    enabled: !propStore && !isCartPage,
  });

  if (isCartPage) {
    return null;
  }

  const store = propStore || data?.store;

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
    <footer className="border-t border-border py-6 mt-auto bg-subtle/20 text-center text-xs text-muted-foreground space-y-2">
      <p className="font-semibold text-foreground">
        &copy; {new Date().getFullYear()} - {store.name}
      </p>
      <p className="opacity-80">
        Powered by Ordexe App • Mobile First Storefront
      </p>
    </footer>
  );
}
