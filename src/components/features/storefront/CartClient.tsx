"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2Icon, PlusIcon, MinusIcon, ShoppingBagIcon, ArrowRightIcon, ArrowLeftIcon } from "lucide-react";
import {
  useCartStore,
  useStoreCartItems,
  useStoreCartTotalPrice,
} from "@/store/use-cart-store";
import { getPublicLandingData } from "@/services/storefront.service";

interface CartClientProps {
  storeSlug: string;
}

export function CartClient({ storeSlug }: CartClientProps) {
  const router = useRouter();
  const items = useStoreCartItems(storeSlug);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const totalPrice = useStoreCartTotalPrice(storeSlug);

  const { data: landingData, isLoading } = useQuery({
    queryKey: ["public-landing", storeSlug],
    queryFn: () => getPublicLandingData(storeSlug),
    staleTime: 60 * 1000,
  });

  const store = landingData?.store;
  const brandColor =
    store?.brandColor &&
    (store.brandColor.startsWith("#") ||
      store.brandColor.startsWith("rgb") ||
      store.brandColor.startsWith("hsl"))
      ? store.brandColor
      : "#10B981";
  const currency = store?.currency || "BDT";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 pb-28">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <Link
            href={`/${storeSlug}`}
            className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors min-w-0"
          >
            <ArrowLeftIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{store?.name || "Back to Store"}</span>
          </Link>

          <div className="flex items-center gap-2 font-bold text-base sm:text-lg">
            <ShoppingBagIcon className="h-5 w-5" style={{ color: brandColor }} />
            <span>Shopping Bag ({items.length})</span>
          </div>

          {items.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => clearCart(storeSlug)}
              className="text-xs text-destructive hover:text-destructive h-8 px-2"
            >
              <Trash2Icon className="h-3.5 w-3.5 mr-1" />
              Clear
            </Button>
          ) : (
            <div className="w-12" /> // Spacer
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-2xl mx-auto px-4 py-6 w-full flex-1 space-y-4">
        {items.length === 0 ? (
          <div className="py-16 text-center space-y-4 border rounded-2xl border-dashed bg-card p-6">
            <div className="size-16 rounded-xl bg-subtle flex items-center justify-center mx-auto text-3xl">
              🛒
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-base text-foreground">Your shopping bag is empty</h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Explore our products and pick your favorites to start your order.
              </p>
            </div>
            <Button
              asChild
              className="mt-2"
              style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
            >
              <Link href={`/${storeSlug}`}>Browse products</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId || "base"}`}
                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-border bg-card shadow-2xs transition-colors hover:border-primary/30"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="size-16 sm:size-20 rounded-lg bg-subtle overflow-hidden shrink-0 flex items-center justify-center border border-border">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="size-full object-cover" />
                    ) : (
                      <span className="text-2xl">🛍️</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h5 className="font-semibold text-sm sm:text-base truncate text-foreground leading-snug">
                      {item.name}
                    </h5>
                    {item.variantName && (
                      <p className="text-xs font-medium text-muted-foreground bg-subtle/60 inline-block px-2 py-0.5 rounded">
                        {item.variantName}
                      </p>
                    )}
                    <p className="font-semibold text-xs sm:text-sm pt-0.5" style={{ color: brandColor }}>
                      {(item.price * item.quantity).toLocaleString()} {currency}
                    </p>
                  </div>
                </div>

                {/* Quantity Controls & Delete */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => updateQuantity(item.productId, item.variantId, 0)}
                    className="size-7 text-muted-foreground hover:text-destructive transition-colors"
                    title="Remove item"
                  >
                    <Trash2Icon className="size-4" />
                  </Button>
                  <div className="flex items-center gap-1 bg-subtle rounded-md p-1 border border-border">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 rounded"
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)}
                    >
                      <MinusIcon className="size-3" />
                    </Button>
                    <span className="w-7 text-center text-xs sm:text-sm font-semibold font-mono">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 rounded"
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}
                    >
                      <PlusIcon className="size-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Sticky Bottom Summary Bar */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border p-4">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="flex items-center justify-between w-full font-semibold text-base sm:text-lg">
              <span className="text-muted-foreground">Subtotal:</span>
              <span style={{ color: brandColor }}>
                {totalPrice.toLocaleString()} {currency}
              </span>
            </div>

            <Button
              type="button"
              size="lg"
              onClick={() => router.push(`/${storeSlug}/checkout`)}
              className="w-full gap-2"
              style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
            >
              <span>Proceed to Checkout</span>
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
