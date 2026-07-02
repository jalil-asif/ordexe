"use client";

import React from "react";
import Link from "next/link";
import { Store as StoreIcon, ShoppingBag, CreditCard, ExternalLink } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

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

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6">
      <div className="flex items-center gap-4">
        <div
          className="flex size-14 shrink-0 items-center justify-center rounded-2xl font-bold text-white text-xl shadow-sm transition-transform hover:scale-105 duration-200"
          style={{ backgroundColor: store?.brandColor || "var(--primary)" }}
        >
          {store?.name ? (
            store.name.charAt(0).toUpperCase()
          ) : (
            <StoreIcon className="size-6" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {store?.name || "Store Overview"}
            </h1>
            {store?.category && (
              <Badge
                variant="secondary"
                className="capitalize text-xs font-medium bg-muted/60"
              >
                {store.category}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-2">
            <span>Store ID: <span className="font-mono text-xs">{storeId}</span></span>
            {store?.slug && (
              <>
                <span>•</span>
                <a
                  href={`https://ordexe.com/${store.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors inline-flex items-center gap-1"
                >
                  <span>ordexe.com/{store.slug}</span>
                  <ExternalLink className="size-3" />
                </a>
              </>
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
