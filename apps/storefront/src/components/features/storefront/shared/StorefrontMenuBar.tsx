"use client";

import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@ordexe/ui/components/navigation-menu";
import type { ProductCategory } from "@ordexe/shared/types/product";
import type { StoreMenu } from "@ordexe/shared/types/storefront";
import { resolveStoreLink, storefrontPath, type StorefrontBase } from "@ordexe/shared/lib/storefront-path";

interface StorefrontMenuBarProps {
  base: StorefrontBase;
  categories: ProductCategory[];
  /** Merchant-added links only. System menus (Home, Category) are rendered here explicitly. */
  menus?: StoreMenu[];
}

export function StorefrontMenuBar({
  base,
  categories,
  menus = [],
}: StorefrontMenuBarProps) {
  return (
    <div className="hidden md:block border-t border-border/50 bg-subtle/50">
      <div className="max-w-4xl mx-auto px-4 py-1 flex items-center">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                className="px-4.5 leading-none py-2.5"
              >
                <Link href={storefrontPath(base, "/")}>Home</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            {/* Categories Dropdown */}
            {categories.length > 0 && (
              <NavigationMenuItem>
                <NavigationMenuTrigger className="font-normal">
                  Categories
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="w-50 md:w-75">
                    {categories.map((category) => (
                      <li key={category.id}>
                        <NavigationMenuLink asChild>
                          <Link
                            href={storefrontPath(base, `/categories/${
                              category.slug || category.publicId
                            }`)}
                          >
                            <div className="text-sm font-medium leading-none">
                              {category.name}
                            </div>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            )}
            {/* Dynamic Menus */}
            {menus.map((menu) => (
              <NavigationMenuItem key={menu.id}>
                <NavigationMenuLink
                  asChild
                  className="px-4.5 leading-none py-2.5"
                >
                  <Link href={resolveStoreLink(base, menu.link)}>{menu.name || menu.label}</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  );
}
