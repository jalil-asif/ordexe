"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import type { CartItem } from "@/store/use-cart-store";
import { useRecordMissedOrder } from "@/lib/missed-order";

interface OrdersPausedProps {
  storeSlug: string;
  storeName?: string;
  items: Pick<CartItem, "productId" | "variantId" | "quantity">[];
  brandColor?: string;
  storeHref: string;
  cartHref: string;
}

/**
 * Checkout while the store's orders for the month are used up. Shoppers
 * aren't told about plans: just that ordering is paused and their bag waits.
 */
export function OrdersPaused({ storeSlug, storeName, items, brandColor, storeHref, cartHref }: OrdersPausedProps) {
  useRecordMissedOrder(storeSlug, items, true);

  return (
    <div className="bg-background text-foreground flex flex-col items-center justify-center p-6 pt-16 text-center space-y-5">
      <div className="size-20 rounded-full bg-subtle flex items-center justify-center">
        <Clock className="size-8 text-muted-foreground" />
      </div>
      <div className="space-y-2 max-w-sm">
        <h3 className="font-bold text-lg">Orders are paused for now</h3>
        <p className="text-sm text-muted-foreground">
          {storeName || "This store"} isn&apos;t taking new orders at the moment. Your bag is saved
          on this device, so you can place your order as soon as they reopen. Please check back soon.
        </p>
      </div>
      <div className="flex items-center gap-3 pt-1">
        <Button asChild variant="outline" className="rounded-full h-11 px-5">
          <Link href={cartHref}>View bag</Link>
        </Button>
        <Button
          asChild
          className="rounded-full h-11 px-6 font-bold"
          style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
        >
          <Link href={storeHref}>Keep browsing</Link>
        </Button>
      </div>
    </div>
  );
}
