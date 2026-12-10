"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { useStoreCartTotalItems } from "@/store/use-cart-store";

/** The bag button. The count is what the shopper's browser has saved, so it is the only part of the header the server cannot know. */
export function HeaderBag({
  storeSlug,
  href,
  brandColor,
}: {
  storeSlug: string;
  href: string;
  brandColor: string;
}) {
  const totalItems = useStoreCartTotalItems(storeSlug);
  return (
    <Button
      asChild
      size="sm"
      className="gap-1.5"
      style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
    >
      <Link href={href} aria-label={totalItems > 0 ? `Bag, ${totalItems} items` : "Bag"}>
        <ShoppingCart className="size-4" />
        <span className="hidden sm:inline">Bag</span>
        {totalItems > 0 && (
          <span className="size-5 flex items-center justify-center rounded-full bg-black/20 text-[10px] font-semibold">
            {totalItems}
          </span>
        )}
      </Link>
    </Button>
  );
}
