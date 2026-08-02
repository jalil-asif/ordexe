import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import type { ProductCategory } from "@/types/product";
import type { StoreMenu } from "@/types/storefront";

interface StorefrontMenuBarProps {
  storeSlug: string;
  categories: ProductCategory[];
  menus?: StoreMenu[];
}

export function StorefrontMenuBar({
  storeSlug,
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
                <Link href={`/${storeSlug}`}>Home</Link>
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
                            href={`/${storeSlug}/categories/${
                              category.slug || category.id
                            }`}
                          >
                            <div className="text-sm font-medium leading-none">
                              {category.name}
                            </div>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                    {/* {categories.length === 0 && (
                    <li className="p-3 text-sm text-muted-foreground text-center">
                      No categories
                    </li>
                  )} */}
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
                  <Link href={menu.link || "#"}>{menu.name || menu.label}</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  );
}
