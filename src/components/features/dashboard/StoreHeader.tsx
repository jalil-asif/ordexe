"use client";

import Link from "next/link";
import { ShoppingBag, CreditCard, ExternalLink } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getBrandColor } from "@/lib/utils";
import { getStorefrontDisplayAddress, getStorefrontUrl } from "@/lib/storefront-url";

interface StoreHeaderProps {
  storeId: string;
}

export function StoreHeader({ storeId }: StoreHeaderProps) {
  const { store, isLoading } = useStore(storeId);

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
        <Link href={`/admin/stores/${storeId}/orders`}>
          <Button
            variant="outline"
            className="gap-2 cursor-pointer shadow-sm hover:border-primary/40 hover:bg-primary/5 transition-all"
          >
            <ShoppingBag className="size-4 text-primary" />
            <span>Orders</span>
          </Button>
        </Link>
        <Link href={`/admin/stores/${storeId}/payments`}>
          <Button
            variant="outline"
            className="gap-2 cursor-pointer shadow-sm hover:border-primary/40 hover:bg-primary/5 transition-all"
          >
            <CreditCard className="size-4 text-primary" />
            <span>Payments</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
