"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@ordexe/ui/components/sheet";

const NAV_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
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
              loading="eager"
            />
            <span className="text-xl font-semibold tracking-tight text-foreground">
              Ordexe
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Button asChild className="rounded-full" variant="ghost">
            <Link href="/signin">Sign in</Link>
          </Button>

          <Button
            asChild
            className="hidden rounded-full px-5 py-2 text-sm font-medium sm:inline-flex"
          >
            <Link href="/signup">Get started</Link>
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
                <div className="mt-6 flex flex-col gap-2 px-2">
                  {NAV_LINKS.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-muted"
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                  <div className="mt-4 border-t border-border pt-4">
                    <Button asChild className="w-full rounded-full">
                      <Link href="/signup">Get started</Link>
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
