"use client";

import Link from "next/link";
import { MapPinIcon, PhoneIcon, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStoreCartTotalItems } from "@/store/use-cart-store";
import { useQuery } from "@tanstack/react-query";
import { getPublicLandingData } from "@/services/storefront.service";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { StoreAppearance, StoreMenu } from "@/types/storefront";

interface StorefrontHeaderProps {
  storeSlug: string;
  store?: StoreAppearance;
  menus?: StoreMenu[];
  onOpenCart?: () => void;
}

export function StorefrontHeader({
  storeSlug,
  store: propStore,
  menus: propMenus,
  onOpenCart,
}: StorefrontHeaderProps) {
  const totalItems = useStoreCartTotalItems(storeSlug);

  const { data } = useQuery({
    queryKey: ["public-landing", storeSlug],
    queryFn: () => getPublicLandingData(storeSlug),
    staleTime: 60 * 1000,
    enabled: !propStore,
  });

  const store = propStore || data?.store;
  const menus = propMenus || data?.menus || [];

  if (!store) {
    return (
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 sm:size-12 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <Skeleton className="h-9 w-20 rounded-md" />
        </div>
      </header>
    );
  }

  const brandColor =
    store.brandColor &&
    (store.brandColor.startsWith("#") ||
      store.brandColor.startsWith("rgb") ||
      store.brandColor.startsWith("hsl"))
      ? store.brandColor
      : "#10B981";

  return (
    <>
      {store.bannerText && (
        <div
          className="px-4 py-2 text-xs font-semibold text-white text-center flex items-center justify-center gap-1.5 transition-opacity hover:opacity-95"
          style={{ backgroundColor: brandColor }}
        >
          <span>{store.bannerText}</span>
          {store.bannerLink && (
            <Link href={store.bannerLink} className="underline font-bold ml-1">
              Learn more
            </Link>
          )}
        </div>
      )}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        {/* Main Header Row */}
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          {/* Brand & Logo */}
          <Link
            href={`/${storeSlug}`}
            className="flex items-center gap-3 min-w-0"
          >
            <div
              className="h-10 w-10 sm:h-12 sm:w-12 rounded-full flex items-center justify-center font-bold text-lg text-white shadow-sm overflow-hidden shrink-0"
              style={{ backgroundColor: brandColor }}
            >
              {store.storeLogo ? (
                <Image
                  src={store.storeLogo}
                  alt={store.name}
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                />
              ) : (
                store.name?.charAt(0).toUpperCase() || "S"
              )}
            </div>
            <div className="min-w-0">
              <h1 className="font-semibold text-base sm:text-lg leading-tight truncate text-foreground">
                {store.name || "Storefront"}
              </h1>
              {store.location && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 truncate mt-0.5">
                  <MapPinIcon className="h-3 w-3 shrink-0" />
                  <span>{store.location}</span>
                </p>
              )}
            </div>
          </Link>

          {/* Action Buttons: Phone & Cart Bag */}
          <div className="flex items-center gap-2">
            {store.phone && (
              <a
                href={`https://wa.me/${store.phone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border border-border bg-card hover:bg-subtle transition-colors"
              >
                <PhoneIcon className="size-3.5 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            )}

            <Button
              asChild
              size="sm"
              className="gap-1.5"
              style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
            >
              <Link href={`/${storeSlug}/cart`} onClick={onOpenCart}>
                <ShoppingCart className="size-4" />
                <span>Bag</span>
                {totalItems > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-black/20 text-[11px] font-semibold">
                    {totalItems}
                  </span>
                )}
              </Link>
            </Button>
          </div>
        </div>

        {/* Navigation Menus Bar */}
        {menus.length > 0 && (
          <div className="border-t border-border bg-subtle">
            <div className="max-w-4xl mx-auto px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs sm:text-sm font-medium no-scrollbar">
              {menus.map((menu) => (
                <Link
                  key={menu.id}
                  href={menu.link || "#"}
                  className="whitespace-nowrap text-muted-foreground hover:text-foreground transition-colors py-1"
                >
                  {menu.label || menu.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
