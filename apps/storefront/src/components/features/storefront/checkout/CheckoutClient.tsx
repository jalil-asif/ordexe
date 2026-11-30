"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Ban, ShoppingBag } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  useCartHydrated,
  useCartStore,
  useStoreCartItems,
} from "@/store/use-cart-store";
import {
  discountQuoteQueryKey,
  usePlaceCheckoutOrder,
  usePublicLanding,
} from "@ordexe/shared/storefront-api/hooks";
import type { CheckoutField, PublicLandingData } from "@ordexe/shared/types/storefront";
import { PLAN_LIMIT_REACHED } from "@ordexe/shared/lib/api-errors";
import { ApiError } from "@ordexe/shared/lib/https";
import {
  forgetRememberedCustomer,
  loadRememberedCustomer,
  saveRememberedCustomer,
  useRememberedCustomer,
  loadCheckoutDraft,
  saveCheckoutDraft,
  clearCheckoutDraft,
} from "@/lib/remembered-customer";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { OrdersPaused } from "./OrdersPaused";
import {
  CheckoutForm,
  CheckoutSkeleton,
  type CheckoutLineItem,
  type CheckoutSubmitPayload,
} from "@ordexe/commerce/checkout/CheckoutForm";

interface CheckoutClientProps {
  storeSlug: string;
  initialLanding?: PublicLandingData | null;
  initialCheckoutConfig?: CheckoutField[] | null;
}

/** Simulated bag contents shown when checkout renders inside the admin design preview iframe. */
const MOCK_PREVIEW_ITEMS: CheckoutLineItem[] = [
  {
    productId: "preview-1",
    name: "Oversized Premium T-Shirt",
    variantName: "Color: Black / Size: L",
    price: 1250,
    quantity: 2,
    variantId: "preview-1",
  },
  {
    productId: "preview-2",
    name: "Minimalist Leather Wallet",
    variantName: "Color: Tan Brown",
    price: 850,
    quantity: 1,
    variantId: "preview-2",
  },
];

/** The shopper's checkout: the bag from this device, placed as a public order. */
export function CheckoutClient({
  storeSlug,
  initialLanding,
  initialCheckoutConfig,
}: CheckoutClientProps) {
  const sp = useStorefrontPath();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSuccessRedirecting, setIsSuccessRedirecting] = useState(false);
  // Set when the store's orders ran out while the shopper was filling the form.
  const [ordersPaused, setOrdersPaused] = useState(false);

  const items = useStoreCartItems(storeSlug);
  const cartHydrated = useCartHydrated();
  const clearCart = useCartStore((state) => state.clearCart);

  const { store, brandColor, isLoading } = usePublicLanding(storeSlug, {
    initialData: initialLanding,
  });

  const isPreviewIframe =
    typeof window !== "undefined" && window.self !== window.top;
  const displayItems =
    items.length === 0 && isPreviewIframe ? MOCK_PREVIEW_ITEMS : items;

  // A returning shopper on this device: fill in what they typed last time.
  // Read after mount so the server render and the first client render match.
  const remembered = useRememberedCustomer(storeSlug, !isPreviewIframe);
  // What was typed before leaving for the bag. The form mounts only in the
  // browser (after the bag is read), so reading the tab's storage is safe.
  const [draft] = useState(() => loadCheckoutDraft(storeSlug));
  const keepDraft = useCallback(
    ({ customerName, customerPhone, customerEmail, customerAddress, note }: Partial<CheckoutSubmitPayload>) =>
      saveCheckoutDraft(storeSlug, { customerName, customerPhone, customerEmail, customerAddress, note }),
    [storeSlug],
  );

  const placeOrderMutation = usePlaceCheckoutOrder(storeSlug, {
    onSuccess: (data) => {
      setIsSuccessRedirecting(true);
      toast.success("Order confirmed!");
      clearCart(storeSlug);
      clearCheckoutDraft(storeSlug);

      // Store the whatsappUrl in sessionStorage so the send page can use it
      if (data.whatsappUrl) {
        sessionStorage.setItem(`waUrl_${data.order?.publicId}`, data.whatsappUrl);
      }

      router.push(sp(`/orders/${data.order?.publicId}/send`));
    },
    onError: (err) => {
      // The store's orders ran out while the shopper filled the form.
      if (err instanceof ApiError && err.code === PLAN_LIMIT_REACHED) {
        setOrdersPaused(true);
        return;
      }
      toast.error(err.message || "Failed to place checkout order");
      // A discount may have changed (used up, expired): re-quote it.
      queryClient.invalidateQueries({
        queryKey: discountQuoteQueryKey(storeSlug),
      });
    },
  });

  const placeOrder = (payload: CheckoutSubmitPayload) => {
    if (isPreviewIframe && items.length === 0) {
      toast.success(
        "Preview simulated! In live store, this sends the order directly to your WhatsApp.",
      );
      return;
    }

    const customer = {
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerEmail: payload.customerEmail,
      customerAddress: payload.customerAddress,
    };
    placeOrderMutation.mutate(payload, {
      // Keep the last address when this order was a pickup.
      onSuccess: () =>
        saveRememberedCustomer(storeSlug, {
          ...customer,
          customerAddress:
            customer.customerAddress ??
            loadRememberedCustomer(storeSlug)?.customerAddress,
        }),
    });
  };

  // Not "No Items to Checkout" before the bag is read.
  if (isLoading || isSuccessRedirecting || !cartHydrated) {
    return <CheckoutSkeleton />;
  }

  if (displayItems.length === 0) {
    return (
      <div className="bg-background text-foreground flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="h-20 w-20 rounded-full bg-subtle flex items-center justify-center text-3xl">
          🛍️
        </div>
        <div className="space-y-1 max-w-xs">
          <h3 className="font-bold text-lg">No Items to Checkout</h3>
          <p className="text-sm text-muted-foreground">
            Please add some items to your shopping bag before continuing to
            checkout.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <Button asChild variant="outline" className="rounded-full h-11 px-5">
            <Link href={sp(`/cart`)}>View Bag</Link>
          </Button>
          <Button
            asChild
            className="rounded-full h-11 px-6 font-bold"
            style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
          >
            <Link href={sp()}>Return to Store</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (store?.meta?.disableCheckout) {
    return (
      <div className="bg-background text-foreground flex flex-col items-center justify-center p-6 text-center space-y-4 pt-16">
        <div className="h-20 w-20 rounded-full bg-subtle flex items-center justify-center text-3xl">
          <Ban />
        </div>
        <div className="space-y-1 max-w-xs">
          <h3 className="font-bold text-lg">Checkout Unavailable</h3>
          <p className="text-sm text-muted-foreground">
            This store is currently temporarily closed and not accepting new
            orders.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <Button
            asChild
            style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
          >
            <Link href={sp()}>Return to Store</Link>
          </Button>
        </div>
      </div>
    );
  }

  // The store's orders for the month are used up: ordering is paused, and
  // the bag waits on this device (shoppers aren't told about plans).
  if (store?.acceptingOrders === false || ordersPaused) {
    return (
      <OrdersPaused
        storeSlug={storeSlug}
        storeName={store?.name}
        items={displayItems}
        brandColor={brandColor}
        storeHref={sp()}
        cartHref={sp(`/cart`)}
      />
    );
  }

  return (
    <CheckoutForm
      storeSlug={storeSlug}
      initialLanding={initialLanding}
      initialCheckoutConfig={initialCheckoutConfig}
      items={displayItems}
      cartHref={sp(`/cart`)}
      rememberedCustomer={remembered}
      initialValues={draft}
      onValuesChange={keepDraft}
      onForgetCustomer={() => forgetRememberedCustomer(storeSlug)}
      submitLabel={
        placeOrderMutation.isPending ? "Placing Order..." : "Place Order"
      }
      submitIcon={<ShoppingBag className="size-5 shrink-0" />}
      brandedSubmit
      isSubmitting={placeOrderMutation.isPending}
      className="px-4"
      onSubmit={placeOrder}
    />
  );
}
