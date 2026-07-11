"use client";

import React, { PropsWithChildren } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ExternalLinkIcon } from "lucide-react";
import { getStoreById } from "@/services/store.service";
import { WebsitePhonePreview } from "@/components/features/website/WebsitePhonePreview";

interface WebsiteDesignLayoutProps extends PropsWithChildren {
  storeId: string;
}

export function WebsiteDesignLayout({
  storeId,
  children,
}: WebsiteDesignLayoutProps) {
  const pathname = usePathname() || "";

  const { data: store } = useQuery({
    queryKey: ["store", storeId],
    queryFn: () => getStoreById(storeId),
    staleTime: 5 * 60 * 1000,
  });

  const storeSlug = store?.slug;
  const liveStoreUrl = storeSlug ? `/${storeSlug}` : "";

  return (
    <div className="space-y-6 pt-2 pb-16">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
            Website Customization
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage your online storefront design, checkout fields, appearance,
            and navigation menus.
          </p>
        </div>
        {liveStoreUrl && (
          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-1.5 w-full sm:w-auto"
            >
              <a href={liveStoreUrl} target="_blank" rel="noreferrer">
                <span>Preview live store</span>
                <ExternalLinkIcon className="size-4" />
              </a>
            </Button>
          </div>
        )}
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-6 sm:gap-8 border-b border-border pb-0 text-sm sm:text-base font-semibold overflow-x-auto">
        <Link
          href={`/admin/stores/${storeId}/website/storefront`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/storefront")
              ? "border-b-2 border-primary text-foreground font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Storefront
        </Link>
        <Link
          href={`/admin/stores/${storeId}/website/checkout`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/checkout")
              ? "border-b-2 border-primary text-foreground font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Checkout
        </Link>
        <Link
          href={`/admin/stores/${storeId}/website/appearance`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/appearance")
              ? "border-b-2 border-primary text-foreground font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Appearance
        </Link>
        <Link
          href={`/admin/stores/${storeId}/website/menu`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/menu")
              ? "border-b-2 border-primary text-foreground font-bold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Menu
        </Link>
      </div>

      {/* Two-Column Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-2">
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-6 w-full min-w-0">{children}</div>

        {/* Right Phone Preview Column */}
        <div className="lg:col-span-5 w-full lg:sticky lg:top-6">
          <WebsitePhonePreview storeId={storeId} />
        </div>
      </div>
    </div>
  );
}
