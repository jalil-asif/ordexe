"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPinIcon,
  MenuIcon,
  MessageCircle,
  SearchIcon,
  ShoppingCart,
  XIcon,
} from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@ordexe/ui/components/sheet";
import { StorefrontMenuBar } from "./StorefrontMenuBar";
import { useStoreCartTotalItems } from "@/store/use-cart-store";
import { usePublicLanding } from "@ordexe/shared/storefront-api/hooks";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import Image from "next/image";
import { StoreAppearance, StoreMenu } from "@ordexe/shared/types/storefront";
import { getBrandColor } from "@ordexe/shared/lib/format";
import {
  useStorefrontBase,
  useStorefrontPath,
} from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { resolveStoreLink } from "@ordexe/shared/lib/storefront-path";
import { safeHref } from "@ordexe/shared/lib/safe-url";

interface StorefrontHeaderProps {
  storeSlug: string;
  store?: StoreAppearance;
  menus?: StoreMenu[];
  categories?: import("@ordexe/shared/types/product").ProductCategory[];
}

export function StorefrontHeader({
  storeSlug,
  store: propStore,
  categories: propCategories,
  menus: propMenus,
}: StorefrontHeaderProps) {
  const sp = useStorefrontPath();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(sp(`/search?q=${encodeURIComponent(q)}`));
  };
  const base = useStorefrontBase();
  const totalItems = useStoreCartTotalItems(storeSlug);

  const {
    store: fetchedStore,
    categories: fetchedCategories,
    menus: fetchedMenus,
  } = usePublicLanding(storeSlug, { enabled: !propStore });

  const store = propStore || fetchedStore;
  const categories = propCategories || fetchedCategories || [];
  const menus = propMenus || fetchedMenus || [];

  // "Home" and "Category" are seeded as system menus by the API and are
  // rendered explicitly below, so only merchant-added links go in the loop.
  const customMenus = menus.filter((menu) => !menu.isSystem);

  useEffect(() => {
    if (typeof window === "undefined" || !store) return;
    const logoUrl = store.storeLogo || "/favicon.ico";
    const isDefault = logoUrl === "/favicon.ico";
    const cleanUrl = isDefault
      ? "/favicon.ico"
      : `${logoUrl.split("?")[0]}?v=${store.publicId}`;

    document.head
      .querySelectorAll("link[rel*='icon'], link[rel='apple-touch-icon']")
      .forEach((el) => el.remove());

    const link = document.createElement("link");
    link.rel = "icon";
    link.type = isDefault ? "image/x-icon" : "image/png";
    link.href = cleanUrl;
    document.head.appendChild(link);
  }, [store]);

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

  const brandColor = getBrandColor(store.brandColor);

  return (
    <>
      {store.bannerText && (
        <div
          className="px-4 py-2 text-xs font-semibold text-white text-center flex items-center justify-center gap-1.5 transition-opacity hover:opacity-95"
          style={{ backgroundColor: brandColor }}
        >
          <span>{store.bannerText}</span>
          {store.bannerLink && (
            <Link href={safeHref(store.bannerLink)} className="underline font-bold ml-1">
              Learn more
            </Link>
          )}
        </div>
      )}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        {/* Main Header Row */}
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {/* Hamburger Menu for Mobile */}
            <div className="md:hidden flex items-center">
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 -ml-2 text-foreground"
                  >
                    <MenuIcon className="size-5" />
                    <span className="sr-only">Toggle menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-full! sm:max-w-full! p-0 flex flex-col border-e-0!"
                >
                  <SheetHeader className="p-4 text-left border-b border-border">
                    <SheetTitle>Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto py-4">
                    <div className="flex flex-col space-y-1 px-3">
                      <SheetClose asChild>
                        <Link
                          href={sp()}
                          className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted transition-colors text-foreground"
                        >
                          Home
                        </Link>
                      </SheetClose>

                      {categories.length > 0 && (
                        <div className="pt-4 pb-2">
                          <h4 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            Categories
                          </h4>
                          {categories.map((category) => (
                            <SheetClose asChild key={category.id}>
                              <Link
                                href={sp(`/categories/${category.slug || category.publicId}`)}
                                className="flex items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-muted transition-colors text-foreground"
                              >
                                {category.name}
                              </Link>
                            </SheetClose>
                          ))}
                        </div>
                      )}

                      {customMenus.length > 0 && (
                        <div className="pt-4 pb-2">
                          <h4 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            Quick Links
                          </h4>
                          {customMenus.map((menu) => (
                            <SheetClose asChild key={menu.id}>
                              <Link
                                href={resolveStoreLink(base, menu.link)}
                                className="flex items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-muted transition-colors text-foreground"
                              >
                                {menu.name || menu.label}
                              </Link>
                            </SheetClose>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Brand & Logo */}
            <Link
              href={sp()}
              className="flex items-center gap-2 sm:gap-3 min-w-0"
            >
              <div
                className="h-9 w-9 sm:h-12 sm:w-12 rounded-full flex items-center justify-center font-bold text-base sm:text-lg text-white shadow-sm overflow-hidden shrink-0"
                style={{ backgroundColor: brandColor }}
              >
                {store.storeLogo ? (
                  <Image
                    src={store.storeLogo}
                    alt={store.name}
                    width={48}
                    height={48}
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                ) : store?.name ? (
                  store.name.substring(0, 2).toUpperCase()
                ) : (
                  "ST"
                )}
              </div>
              <div className="min-w-0">
                <h1 className="font-semibold text-sm sm:text-lg leading-tight truncate text-foreground">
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
          </div>

          {/* Action Buttons: Search, WhatsApp & Cart Bag */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label={searchOpen ? "Close search" : "Search products"}
              aria-expanded={searchOpen}
              className="flex items-center p-2 rounded-md border border-border bg-card hover:bg-subtle transition-colors"
            >
              {searchOpen ? (
                <XIcon className="size-4" />
              ) : (
                <SearchIcon className="size-4" />
              )}
            </button>
            {store.phone && (
              <a
                href={`https://wa.me/${store.phone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Message ${store.name || "the store"} on WhatsApp`}
                className="flex items-center gap-1.5 text-xs font-medium p-2 sm:px-3 sm:py-1.5 rounded-md border border-border bg-card hover:bg-subtle transition-colors"
              >
                <MessageCircle className="size-4 sm:size-3.5 text-emerald-600" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            )}

            {!store.meta?.disableCheckout && (
              <Button
                asChild
                size="sm"
                className="gap-1.5"
                style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
              >
                <Link
                  href={sp(`/cart`)}
                  aria-label={
                    totalItems > 0 ? `Bag, ${totalItems} items` : "Bag"
                  }
                >
                  <ShoppingCart className="size-4" />
                  <span className="hidden sm:inline">Bag</span>
                  {totalItems > 0 && (
                    <span className="size-5 flex items-center justify-center rounded-full bg-black/20 text-[10px] font-semibold">
                      {totalItems}
                    </span>
                  )}
                </Link>
              </Button>
            )}
          </div>
        </div>

        {searchOpen && (
          <form
            role="search"
            onSubmit={submitSearch}
            className="max-w-4xl mx-auto px-4 pb-3 flex gap-2"
          >
            <input
              type="search"
              name="q"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              maxLength={100}
              className="flex-1 h-10 rounded-full border border-border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button
              type="submit"
              size="sm"
              className="h-10 rounded-full px-5"
              style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
            >
              Search
            </Button>
          </form>
        )}

        {/* Navigation Menus Bar */}
        <StorefrontMenuBar
          categories={categories}
          menus={customMenus}
        />
      </header>
    </>
  );
}
