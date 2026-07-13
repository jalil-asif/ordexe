"use client";

import React, { PropsWithChildren } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ExternalLinkIcon } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { WebsitePhonePreview } from "@/components/features/website/WebsitePhonePreview";

interface WebsiteDesignLayoutProps extends PropsWithChildren {
  storeId: string;
}

export function WebsiteDesignLayout({
  storeId,
  children,
}: WebsiteDesignLayoutProps) {
  const pathname = usePathname() || "";

  const { store } = useStore(storeId);

  const storeSlug = store?.slug;
  const liveStoreUrl = storeSlug ? `/${storeSlug}` : "";

  return (
    <div className="space-y-6 pt-2 pb-16">
      {liveStoreUrl && (
        <Button
          asChild
          variant="outline"
          size="sm"
          className="gap-1.5 absolute right-6 top-5 max-sm:size-8 max-sm:rounded-sm"
        >
          <a href={liveStoreUrl} target="_blank" rel="noreferrer">
            <span className="max-sm:hidden">Preview store</span>
            <ExternalLinkIcon className="size-4" />
          </a>
        </Button>
      )}

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-6 sm:gap-8 border-b border-border pb-0 text-sm font-medium overflow-x-auto">
        <Link
          href={`/admin/stores/${storeId}/website/storefront`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/storefront")
              ? "border-b-2 border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Storefront
        </Link>
        <Link
          href={`/admin/stores/${storeId}/website/checkout`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/checkout")
              ? "border-b-2 border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Checkout
        </Link>
        <Link
          href={`/admin/stores/${storeId}/website/appearance`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/appearance")
              ? "border-b-2 border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Appearance
        </Link>
        <Link
          href={`/admin/stores/${storeId}/website/menu`}
          className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
            pathname.includes("/menu")
              ? "border-b-2 border-primary text-foreground"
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
