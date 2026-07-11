"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBagIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStoreCartTotalItems } from "@/store/use-cart-store";
import type { StoreAppearance, StoreMenu } from "@/types/storefront";

interface StorefrontHeaderProps {
  storeSlug: string;
  store: StoreAppearance;
  menus?: StoreMenu[];
  categories?: { id: string; name: string; slug: string }[];
  selectedCategoryId?: string;
  onSelectCategory?: (categoryId: string) => void;
  onOpenCart?: () => void;
}

export function StorefrontHeader({
  storeSlug,
  store,
  menus = [],
  categories = [],
  selectedCategoryId,
  onSelectCategory,
  onOpenCart,
}: StorefrontHeaderProps) {
  const totalItems = useStoreCartTotalItems(storeSlug);
  const brandColor =
    store.brandColor &&
    (store.brandColor.startsWith("#") ||
      store.brandColor.startsWith("rgb") ||
      store.brandColor.startsWith("hsl"))
      ? store.brandColor
      : "#10B981";

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b">
      {/* Top Banner Announcement */}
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
              <img
                src={store.storeLogo}
                alt={store.name}
                className="h-full w-full object-cover"
              />
            ) : (
              store.name?.charAt(0).toUpperCase() || "S"
            )}
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base sm:text-lg leading-tight truncate text-foreground">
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
              <ShoppingBagIcon className="size-4" />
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
        <div className="border-t border-border bg-subtle/30">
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

      {/* Category Tabs Bar */}
      {store.showCategories !== false &&
        categories.length > 0 &&
        onSelectCategory && (
          <div className="border-t border-border bg-card">
            <div className="max-w-4xl mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => onSelectCategory("")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                  !selectedCategoryId
                    ? "text-white shadow-2xs font-semibold"
                    : "bg-subtle text-muted-foreground hover:text-foreground"
                }`}
                style={
                  !selectedCategoryId ? { backgroundColor: brandColor } : {}
                }
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                    selectedCategoryId === cat.id
                      ? "text-white shadow-2xs font-semibold"
                      : "bg-subtle text-muted-foreground hover:text-foreground"
                  }`}
                  style={
                    selectedCategoryId === cat.id
                      ? { backgroundColor: brandColor }
                      : {}
                  }
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}
    </header>
  );
}
