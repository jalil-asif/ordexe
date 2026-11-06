"use client";

import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { Button } from "@ordexe/ui/components/button";
import { Badge } from "@ordexe/ui/components/badge";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@ordexe/ui/components/avatar";
import { getBrandColor } from "@ordexe/shared/lib/format";
import {
  getStorefrontDisplayAddress,
  getStorefrontUrl,
} from "@ordexe/shared/lib/storefront-url";

interface StoreHeaderProps {
  storePublicId: string;
}

export function StoreHeader({ storePublicId }: StoreHeaderProps) {
  const { store, isLoading } = useStore(storePublicId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>
    );
  }

  const brandLogo = store?.storeLogo || store?.logo;
  const safeBrandColor = getBrandColor(store?.brandColor);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-12 rounded-lg shrink-0">
          <AvatarImage
            src={brandLogo ?? undefined}
            alt={store?.name}
            className="object-cover"
          />
          <AvatarFallback
            className="size-12 rounded-lg font-heading font-bold text-lg text-white"
            style={{ backgroundColor: safeBrandColor }}
          >
            {store?.name ? store.name.substring(0, 2).toUpperCase() : "ST"}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-medium">
              {store?.name || "Store Overview"}
            </h1>
            {store?.category && (
              <Badge
                variant="secondary"
                className="capitalize text-xs font-medium"
              >
                {store.category}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-2">
            {store?.slug && (
              <a
                href={getStorefrontUrl(store)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors inline-flex items-center gap-1 text-xs"
              >
                <span>{getStorefrontDisplayAddress(store)}</span>
                <ExternalLink className="size-3" />
              </a>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {store?.slug && (
          <Button variant="outline" asChild className="gap-2">
            <a
              href={getStorefrontUrl(store)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="size-4" />
              <span>View store</span>
            </a>
          </Button>
        )}
        <Button asChild className="gap-2">
          <Link href={`/admin/stores/${storePublicId}/orders/new`}>
            <Plus className="size-4" />
            <span>Create order</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
