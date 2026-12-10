import Link from "next/link";
import { MenuIcon, MessageCircle } from "lucide-react";
import { buttonVariants } from "@ordexe/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@ordexe/ui/components/sheet";
import { MediaImage } from "@ordexe/ui/components/media-image";
import type { ProductCategory } from "@ordexe/shared/types/product";
import type { StoreAppearance, StoreMenu } from "@ordexe/shared/types/storefront";
import { getBrandColor } from "@ordexe/shared/lib/format";
import { resolveStoreLink, storefrontPath, type StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import { safeHref } from "@ordexe/shared/lib/safe-url";
import { whatsAppLink } from "@ordexe/shared/lib/whatsapp";
import { StorefrontMenuBar } from "./StorefrontMenuBar";
import { HeaderBag } from "./HeaderBag";
import { HeaderSearch, SearchForm, SearchToggle } from "./HeaderSearch";

interface StorefrontHeaderProps {
  storeSlug: string;
  base: StorefrontBase;
  store: StoreAppearance;
  menus: StoreMenu[];
  categories: ProductCategory[];
}

/**
 * The store's banner and top bar, drawn from the layout's data. Only the
 * search, the bag count and the menus' open and close run in the browser.
 */
export function StorefrontHeader({
  storeSlug,
  base,
  store,
  menus,
  categories,
}: StorefrontHeaderProps) {
  // "Home" and "Category" are seeded as system menus by the API and are
  // rendered explicitly below, so only merchant-added links go in the loop.
  const customMenus = menus.filter((menu) => !menu.isSystem);
  const brandColor = getBrandColor(store.brandColor);
  const homeHref = storefrontPath(base, "/");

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
      <HeaderSearch>
        <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
          {/* Main Header Row */}
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Hamburger Menu for Mobile */}
              <div className="md:hidden flex items-center">
                <Sheet>
                  {/* No asChild around a <Button>: the dev server hands the
                      browser that child in a form the trigger cannot use, and the
                      button is not drawn at all. */}
                  <SheetTrigger
                    className={buttonVariants({
                      variant: "ghost",
                      size: "icon",
                      className: "shrink-0 -ml-2 text-foreground",
                    })}
                  >
                    <MenuIcon className="size-5" />
                    <span className="sr-only">Toggle menu</span>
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
                            href={homeHref}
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
                                  href={storefrontPath(base, `/categories/${category.slug || category.publicId}`)}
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
              <Link href={homeHref} className="flex items-center gap-2 sm:gap-3 min-w-0">
                <div
                  className="h-9 w-9 sm:h-12 sm:w-12 rounded-full flex items-center justify-center font-bold text-base sm:text-lg text-white shadow-sm overflow-hidden shrink-0"
                  style={{ backgroundColor: brandColor }}
                >
                  {store.storeLogo ? (
                    <MediaImage
                      src={store.storeLogo}
                      alt={store.name}
                      width={48}
                      height={48}
                      className="h-full w-full object-cover"
                      loading="eager"
                    />
                  ) : store.name ? (
                    store.name.substring(0, 2).toUpperCase()
                  ) : (
                    "ST"
                  )}
                </div>
                <div className="min-w-0">
                  {/* Not a heading: each page has its own h1. */}
                  <p className="font-semibold text-sm sm:text-lg leading-tight truncate text-foreground">
                    {store.name || "Storefront"}
                  </p>
                </div>
              </Link>
            </div>

            {/* Action Buttons: Search, WhatsApp & Cart Bag */}
            <div className="flex items-center gap-2">
              <SearchToggle />
              {store.phone && (
                <a
                  href={whatsAppLink(store.phone)}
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
                <HeaderBag
                  storeSlug={storeSlug}
                  href={storefrontPath(base, "/cart")}
                  brandColor={brandColor}
                />
              )}
            </div>
          </div>

          <SearchForm brandColor={brandColor} />

          {/* Navigation Menus Bar */}
          <StorefrontMenuBar base={base} categories={categories} menus={customMenus} />
        </header>
      </HeaderSearch>
    </>
  );
}
