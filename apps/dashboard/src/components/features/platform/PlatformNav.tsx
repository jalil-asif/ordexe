"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@ordexe/ui/lib/utils";

const PLATFORM_LINKS = [
  { href: "/admin/platform/payments", label: "Payment reviews" },
  { href: "/admin/platform/stores", label: "Stores" },
  { href: "/admin/platform/users", label: "Users" },
] as const;

/** Section tabs for the platform admin area. */
export function PlatformNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Platform admin" className="flex gap-1 border-b border-border pt-4">
      {PLATFORM_LINKS.map((link) => {
        const isActive = pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
