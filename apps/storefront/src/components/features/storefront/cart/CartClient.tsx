"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePublicLanding } from "@ordexe/shared/storefront-api/hooks";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Trash2Icon, PlusIcon, MinusIcon, ArrowRightIcon } from "lucide-react";
import {
  lineMax,
  useCartHydrated,
  useCartStore,
  useStoreCartItems,
  useStoreCartTotalPrice,
} from "@/store/use-cart-store";
import { MediaImage } from "@ordexe/ui/components/media-image";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { PublicLandingData } from "@ordexe/shared/types/storefront";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { useRecordMissedOrder } from "@/lib/missed-order";

interface CartClientProps {
  storeSlug: string;
  initialLanding?: PublicLandingData | null;
}

export function CartClient({ storeSlug, initialLanding }: CartClientProps) {
  const sp = useStorefrontPath();
  const router = useRouter();
  const items = useStoreCartItems(storeSlug);
  const cartHydrated = useCartHydrated();
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const totalPrice = useStoreCartTotalPrice(storeSlug);

  const { store, brandColor, currency, isLoading } = usePublicLanding(storeSlug, {
    initialData: initialLanding,
  });
  // The store's orders for the month are used up: checkout is paused.
  const ordersPaused = !store?.meta?.disableCheckout && store?.acceptingOrders === false;
  useRecordMissedOrder(storeSlug, items, ordersPaused && cartHydrated);

  // Not "Your shopping bag is empty" before the bag is read.
  if (isLoading || !cartHydrated) {
    return (
      <div className="min-h-screen bg-background max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  const isCheckoutDisabled = !!store?.meta?.disableCheckout;

  return (
    <div className="bg-background text-foreground flex flex-col pb-28">
      {/* Main Content Area */}
      <main className="max-w-2xl mx-auto px-4 py-6 w-full flex-1 space-y-4">
        {items.length === 0 ? (
          <div className="py-16 text-center space-y-4 border border-border rounded-2xl border-dashed bg-card p-6">
            <div className="size-16 rounded-xl bg-subtle flex items-center justify-center mx-auto text-3xl">
              🛒
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-base text-foreground">
                Your shopping bag is empty
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Explore our products and pick your favorites to start your
                order.
              </p>
            </div>
            <Button
              asChild
              className="mt-2"
              style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
            >
              <Link href={sp()}>Browse products</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId || "base"}`}
                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-border"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="size-16 sm:size-20 rounded-lg shadow overflow-hidden shrink-0">
                    {item.image ? (
                      <MediaImage
                        src={item.image}
                        alt={item.name}
                        width={100}
                        height={100}
                        className="size-full object-cover"
                      />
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
                    <p
                      className="font-semibold text-xs sm:text-sm pt-0.5"
                      style={{ color: brandColor }}
                    >
                      {formatMoney(item.price * item.quantity, currency)}
                      {item.quantity > 1 && (
                        <span className="ms-1.5 font-normal text-muted-foreground">
                          ({item.quantity} × {formatMoney(item.price, currency)})
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Quantity Controls & Delete */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      updateQuantity(storeSlug, item.productId, item.variantId, 0)
                    }
                    className="size-7 text-muted-foreground hover:text-destructive transition-colors"
                    title="Remove item"
                    aria-label={`Remove ${item.name} from the bag`}
                  >
                    <Trash2Icon className="size-4" />
                  </Button>
                  <div className="flex items-center gap-1 bg-subtle rounded-md p-1 border border-border">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 rounded"
                      aria-label={`Remove one ${item.name}`}
                      onClick={() =>
                        updateQuantity(
                          storeSlug,
                          item.productId,
                          item.variantId,
                          item.quantity - 1,
                        )
                      }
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
                      onClick={() =>
                        updateQuantity(
                          storeSlug,
                          item.productId,
                          item.variantId,
                          item.quantity + 1,
                        )
                      }
                      disabled={
                        isCheckoutDisabled ||
                        item.quantity >= lineMax(item)
                      }
                      aria-label={`Add one more ${item.name}`}
                    >
                      <PlusIcon className="size-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            <div className="pt-2 text-center">
              <Link
                href={sp()}
                className="text-sm font-medium text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
              >
                Continue shopping
              </Link>
            </div>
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
                {formatMoney(totalPrice, currency)}
              </span>
            </div>

            {ordersPaused ? (
              <>
                <p className="text-xs text-muted-foreground text-center">
                  This store isn&apos;t taking new orders right now. Your bag is saved on
                  this device: check back soon to place your order.
                </p>
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
                  disabled
                >
                  Orders paused
                </Button>
              </>
            ) : (
              <Button
                type="button"
                size="lg"
                onClick={() => router.push(sp(`/checkout`))}
                className="w-full gap-2"
                style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
                disabled={isCheckoutDisabled}
              >
                <span>{isCheckoutDisabled ? "Temporarily closed" : "Proceed to Checkout"}</span>
                {!isCheckoutDisabled && <ArrowRightIcon className="size-4" />}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
