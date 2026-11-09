"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { usePublicLanding } from "@ordexe/shared/storefront-api/hooks";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import type { StoreAppearance } from "@ordexe/shared/types/storefront";
import Image from "next/image";
import { APP_URL } from "@ordexe/shared/lib/constants";
import { StoreSocialLinks } from "./StoreSocialLinks";
import moment from "moment";

// Absolute: the storefront may be on a store subdomain or custom domain.
const SIGNUP_URL = `${APP_URL || "https://ordexe.app"}/signup`;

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
        &copy; {moment().year()} - {store.name}
      </p>
      {store.showPoweredBy !== false && (
        <a
          href={SIGNUP_URL}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-subtle"
        >
          <Image
            src="/images/logo/logo.svg"
            alt=""
            width={16}
            height={16}
            className="size-4"
          />
          Create your Ordexe app
        </a>
      )}
    </footer>
  );
}
