"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const components: { title: string; href: string; description: string }[] = [
  {
    title: "Storefronts",
    href: "/products/storefronts",
    description:
      "Fully immersive 3D storefronts for your meta-oriented business.",
  },
  {
    title: "Avatars",
    href: "/products/avatars",
    description: "Custom branded avatars and wearables for your customers.",
  },
  {
    title: "Analytics",
    href: "/products/analytics",
    description: "Real-time spatial analytics to track engagement and traffic.",
  },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="mx-auto flex h-20 max-w-screen-2xl items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center space-x-2.5">
            <Image
              src="/images/logo/logo.svg"
              className="h-8 w-auto"
              width={40}
              height={40}
              alt="Ordexe Logo"
            />
            <span className="text-xl font-semibold tracking-tight text-foreground">
              Ordexe
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/signup"
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Get started
            </Link>

            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="h-9 bg-transparent px-3 text-sm font-medium text-foreground hover:bg-muted">
                    Products
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-100 gap-3 p-4 md:w-125 md:grid-cols-2 lg:w-150">
                      <li className="row-span-3">
                        <NavigationMenuLink asChild>
                          <Link
                            className="flex h-full w-full select-none flex-col justify-end rounded-md bg-linear-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md"
                            href="/"
                          >
                            <div className="mb-2 mt-4 text-lg font-medium">
                              Ordexe Platform
                            </div>
                            <p className="text-sm leading-tight text-muted-foreground">
                              The all-in-one platform for establishing and
                              managing your business presence in the metaverse.
                            </p>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                      {components.map((component) => (
                        <ListItem
                          key={component.title}
                          title={component.title}
                          href={component.href}
                        >
                          {component.description}
                        </ListItem>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>

            <Link
              href="/about"
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Learn
            </Link>
            <Link
              href="/contact"
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Support
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full text-foreground hover:bg-muted"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Button>

          <Button asChild className="rounded-full" variant="ghost">
            <Link href="/signin">Sign in</Link>
          </Button>

          <Button
            asChild
            className="hidden rounded-full px-5 py-2 text-sm font-medium sm:inline-flex"
          >
            <Link href="/signup" className="flex items-center gap-1">
              <span>Start now</span>
            </Link>
          </Button>

          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader className="border-b border-border pb-4">
                  <SheetTitle className="flex items-center gap-2">
                    <Image
                      src="/images/logo/logo.svg"
                      className="h-7 w-auto"
                      width={32}
                      height={32}
                      alt="Ordexe Logo"
                    />
                    <span>Ordexe</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    href="/signup"
                    className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-muted"
                  >
                    Get started
                  </Link>
                  <Link
                    href="/products/storefronts"
                    className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-muted"
                  >
                    Storefronts
                  </Link>
                  <Link
                    href="/products/avatars"
                    className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-muted"
                  >
                    Avatars
                  </Link>
                  <Link
                    href="/products/analytics"
                    className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-muted"
                  >
                    Analytics
                  </Link>
                  <Link
                    href="/about"
                    className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-muted"
                  >
                    Learn
                  </Link>
                  <Link
                    href="/contact"
                    className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-muted"
                  >
                    Support
                  </Link>
                  <div className="mt-4 border-t border-border pt-4">
                    <Button asChild className="w-full rounded-full">
                      <Link href="/signup">Start now</Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className,
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";
