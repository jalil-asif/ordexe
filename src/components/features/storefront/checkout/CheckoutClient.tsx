"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PhoneIcon } from "lucide-react";
import {
  useCartStore,
  useStoreCartItems,
  useStoreCartTotalPrice,
} from "@/store/use-cart-store";
import {
  usePublicLanding,
  usePublicCheckoutConfig,
  usePlaceCheckoutOrder,
} from "@/hooks/use-storefront";
import type { CheckoutField, PublicLandingData } from "@/types/storefront";
import { MOCK_PREVIEW_ITEMS, resolveCheckoutFields } from "./checkout-fields";
import { CustomerFieldsCard } from "./CustomerFieldsCard";
import {
  DiscountCodeCard,
  type AppliedDiscount,
} from "./DiscountCodeCard";
import { OrderSummaryCard } from "./OrderSummaryCard";
import { DeliveryOptionsCard } from "./DeliveryOptionsCard";
import type { DeliveryOption } from "@/types/storefront";

interface CheckoutClientProps {
  storeSlug: string;
  initialLanding?: PublicLandingData | null;
  initialCheckoutConfig?: CheckoutField[] | null;
}

export interface CheckoutFormValues {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  note?: string;
  customFields?: Record<string, string>;
  deliveryOptionId?: string;
}

export function CheckoutClient({
  storeSlug,
  initialLanding,
  initialCheckoutConfig,
}: CheckoutClientProps) {
  const router = useRouter();
  const items = useStoreCartItems(storeSlug);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = useStoreCartTotalPrice(storeSlug);

  const [appliedDiscount, setAppliedDiscount] =
    useState<AppliedDiscount | null>(null);
  const [selectedDelivery, setSelectedDelivery] =
    useState<DeliveryOption | null>(null);

  const {
    brandColor,
    currency,
    isLoading: loadingLanding,
  } = usePublicLanding(storeSlug, { initialData: initialLanding });

  const { fieldsConfig, isLoading: loadingFields } = usePublicCheckoutConfig(
    storeSlug,
    { initialData: initialCheckoutConfig },
  );

  const form = useForm<CheckoutFormValues>();

  const placeOrderMutation = usePlaceCheckoutOrder(storeSlug, {
    onSuccess: (data) => {
      toast.success("Order confirmed! Opening WhatsApp...");
      clearCart(storeSlug);
      router.push(`/${storeSlug}`);
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank");
      }
    },
    onError: (err) => {
      toast.error(err.message || "Failed to place checkout order");
    },
  });

  const isPreviewIframe =
    typeof window !== "undefined" && window.self !== window.top;

  const displayItems = useMemo(
    () => (items.length > 0 ? items : isPreviewIframe ? MOCK_PREVIEW_ITEMS : []),
    [items, isPreviewIframe],
  );

  const displaySubtotal = useMemo(
    () =>
      items.length > 0
        ? subtotal
        : isPreviewIframe
          ? displayItems.reduce((acc, i) => acc + i.price * i.quantity, 0)
          : 0,
    [items.length, subtotal, isPreviewIframe, displayItems],
  );

  const deliveryFee = useMemo(() => {
    if (!selectedDelivery) return 0;
    if (appliedDiscount?.code === "FREE_DELIVERY") return 0;
    return Number(selectedDelivery.price) || 0;
  }, [selectedDelivery, appliedDiscount?.code]);

  const finalTotal = useMemo(
    () => Math.max(0, displaySubtotal - (appliedDiscount?.discountAmount || 0)) + deliveryFee,
    [displaySubtotal, appliedDiscount?.discountAmount, deliveryFee],
  );

  const fields = useMemo(
    () => resolveCheckoutFields(fieldsConfig),
    [fieldsConfig],
  );

  const onSubmit = (values: CheckoutFormValues) => {
    if (displayItems.length === 0) {
      toast.error("Your shopping bag is empty");
      return;
    }
    if (isPreviewIframe && items.length === 0) {
      toast.success(
        "Preview simulated! In live store, this sends the order directly to your WhatsApp.",
      );
      return;
    }
    placeOrderMutation.mutate({
      customerName: values.customerName.trim(),
      customerPhone: values.customerPhone.trim(),
      customerEmail: values.customerEmail?.trim() || undefined,
      deliveryOptionId: selectedDelivery?.id,
      discountCode: appliedDiscount?.code,
      note: values.note?.trim() || undefined,
      items: displayItems.map((i) => ({
        productId: i.productId,
        variantId: i.variantId || undefined,
        quantity: i.quantity,
      })),
    });
  };

  if (loadingLanding || loadingFields) {
    return (
      <div className="min-h-screen bg-background max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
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
            <Link href={`/${storeSlug}/cart`}>View Bag</Link>
          </Button>
          <Button
            asChild
            className="rounded-full h-11 px-6 font-bold"
            style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
          >
            <Link href={`/${storeSlug}`}>Return to Store</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="max-w-2xl mx-auto px-4 py-6 w-full flex-1 space-y-6"
        >
          <CustomerFieldsCard fields={fields} />

          <DeliveryOptionsCard
            storeSlug={storeSlug}
            brandColor={brandColor}
            currency={currency}
            selectedOptionId={selectedDelivery?.id}
            onSelectOption={setSelectedDelivery}
          />

          <DiscountCodeCard
            storeSlug={storeSlug}
            currency={currency}
            subtotal={displaySubtotal}
            itemsCount={displayItems.reduce((acc, i) => acc + i.quantity, 0)}
            appliedDiscount={appliedDiscount}
            onApply={setAppliedDiscount}
            onRemove={() => setAppliedDiscount(null)}
          />

          <OrderSummaryCard
            storeSlug={storeSlug}
            items={displayItems}
            subtotal={displaySubtotal}
            deliveryFee={deliveryFee}
            total={finalTotal}
            appliedDiscount={appliedDiscount}
            showItems={fields.showCartItems}
            currency={currency}
            brandColor={brandColor}
          />

          <div className="max-w-2xl mx-auto">
            <Button
              type="submit"
              size="lg"
              disabled={
                placeOrderMutation.isPending || displayItems.length === 0
              }
              className="w-full gap-2 transition-transform active:scale-[0.99]"
              style={{ backgroundColor: "#25D366", color: "#FFFFFF" }}
            >
              <PhoneIcon className="size-5 fill-current shrink-0" />
              <span>
                {placeOrderMutation.isPending
                  ? "Sending Order..."
                  : "Order via WhatsApp"}
              </span>
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
