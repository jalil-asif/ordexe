"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Ban, Check, Plus, ShoppingBag } from "lucide-react";
import {
  useCartStore,
  useStoreCartItems,
  useStoreCartTotalPrice,
  type CartItem,
} from "@/store/use-cart-store";
import {
  discountQuoteQueryKey,
  useDiscountQuote,
  usePublicLanding,
  usePublicCheckoutConfig,
  usePlaceCheckoutOrder,
} from "@/hooks/use-storefront";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateAdminOrder, useUpdateAdminOrder } from "@/hooks/use-orders";
import type { CheckoutField, PublicLandingData } from "@/types/storefront";
import {
  DEFAULT_PAYMENT_METHOD,
  ORDER_STATUS,
  PAYMENT_STATUS,
  type Order,
  type PaymentMethod,
} from "@/types/order";
import { MOCK_PREVIEW_ITEMS, resolveCheckoutFields } from "./checkout-fields";
import { CustomerFieldsCard } from "./CustomerFieldsCard";
import { DiscountCodeCard, type AppliedDiscount } from "./DiscountCodeCard";
import { OrderSummaryCard } from "./OrderSummaryCard";
import { DeliveryOptionsCard } from "./DeliveryOptionsCard";
import { PaymentMethodCard } from "./PaymentMethodCard";
import {
  AdminProductSearchDialog,
  type SelectedProductItem,
} from "./AdminProductSearchDialog";
import { DELIVERY_OPTION_TYPE, type DeliveryOption } from "@/types/storefront";
import { isPlanLimitError } from "@/lib/plan-limit";
import {
  forgetRememberedCustomer,
  loadRememberedCustomer,
  saveRememberedCustomer,
  useRememberedCustomer,
} from "@/lib/remembered-customer";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface CheckoutClientProps {
  storeSlug: string;
  initialLanding?: PublicLandingData | null;
  initialCheckoutConfig?: CheckoutField[] | null;
  isAdminMode?: boolean;
  adminStoreId?: string;
  initialOrder?: Order;
  /** Admin: start a new order with a known customer's details. */
  prefillCustomer?: Pick<
    CheckoutFormValues,
    "customerName" | "customerPhone" | "customerEmail" | "customerAddress"
  >;
}

export interface CheckoutFormValues {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  note?: string;
  customFields?: Record<string, string>;
  deliveryOptionId?: string;
}

export function CheckoutClient({
  storeSlug,
  initialLanding,
  initialCheckoutConfig,
  isAdminMode,
  adminStoreId,
  initialOrder,
  prefillCustomer,
}: CheckoutClientProps) {
  const sp = useStorefrontPath();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSuccessRedirecting, setIsSuccessRedirecting] = useState(false);

  // Public Cart State
  const publicItems = useStoreCartItems(storeSlug);
  const clearCart = useCartStore((state) => state.clearCart);
  const publicSubtotal = useStoreCartTotalPrice(storeSlug);

  // Admin local state
  const [adminItems, setAdminItems] = useState<CartItem[]>(() => {
    if (initialOrder?.items) {
      return initialOrder.items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId || undefined,
        name: i.productName,
        variantName: i.variantName || undefined,
        price: Number(i.unitPrice),
        quantity: i.quantity,
        image: i.productImage || undefined,
        storeSlug,
      }));
    }
    return [];
  });

  const items = isAdminMode ? adminItems : publicItems;
  const subtotal = isAdminMode
    ? adminItems.reduce((acc, i) => acc + i.price * i.quantity, 0)
    : publicSubtotal;

  const handleAdminAddItem = (selected: SelectedProductItem) => {
    setAdminItems((prev) => {
      const existing = prev.find(
        (i) =>
          i.productId === selected.product.id &&
          i.variantId === selected.variant?.id,
      );
      if (existing) {
        return prev.map((i) =>
          i.productId === existing.productId &&
          i.variantId === existing.variantId
            ? { ...i, quantity: i.quantity + selected.quantity }
            : i,
        );
      }
      return [
        ...prev,
        {
          productId: selected.product.id,
          variantId: selected.variant?.id,
          name: selected.product.name,
          variantName: selected.variant?.name,
          price: selected.variant?.price ?? selected.product.price,
          quantity: selected.quantity,
          image: selected.product.images?.[0]?.url,
          storeSlug,
        },
      ];
    });
  };

  // The code the shopper applied; the amount always comes from a server quote.
  const [appliedCode, setAppliedCode] = useState<string | null>(
    initialOrder?.discountCode ?? null,
  );

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialOrder?.paymentMethod ?? DEFAULT_PAYMENT_METHOD,
  );

  const [selectedDelivery, setSelectedDelivery] =
    useState<DeliveryOption | null>(() => {
      if (initialOrder?.deliveryOptionId) {
        // Mocking DeliveryOption just enough for DeliveryOptionsCard to select it initially
        return {
          id: initialOrder.deliveryOptionId,
          name: initialOrder.deliveryOptionName || "",
          price: initialOrder.deliveryFee.toString(),
          type:
            initialOrder.deliveryOptionType ?? DELIVERY_OPTION_TYPE.DELIVERY,
        } as DeliveryOption;
      }
      return null;
    });

  const {
    store,
    brandColor,
    currency,
    isLoading: loadingLanding,
  } = usePublicLanding(storeSlug, { initialData: initialLanding });

  const { fieldsConfig, isLoading: loadingFields } = usePublicCheckoutConfig(
    storeSlug,
    { initialData: initialCheckoutConfig },
  );

  const form = useForm<CheckoutFormValues>({
    defaultValues: {
      customerName:
        initialOrder?.customerName || prefillCustomer?.customerName || "",
      customerPhone:
        initialOrder?.customerPhone || prefillCustomer?.customerPhone || "",
      customerEmail:
        initialOrder?.customerEmail || prefillCustomer?.customerEmail || "",
      customerAddress:
        initialOrder?.customerAddress || prefillCustomer?.customerAddress || "",
      note: initialOrder?.note || "",
      deliveryOptionId: initialOrder?.deliveryOptionId || undefined,
      customFields:
        (initialOrder?.customerCustomFields as Record<string, string>) ||
        undefined,
    },
  });

  const placeOrderMutation = usePlaceCheckoutOrder(storeSlug, {
    onSuccess: (data) => {
      setIsSuccessRedirecting(true);
      toast.success("Order confirmed!");
      clearCart(storeSlug);

      // Store the whatsappUrl in sessionStorage so the send page can use it
      if (data.whatsappUrl) {
        sessionStorage.setItem(`waUrl_${data.order?.id}`, data.whatsappUrl);
      }

      router.push(sp(`/orders/${data.order?.id}/send`));
    },
    onError: (err) => {
      // The store hit its plan's monthly order cap; the API message is
      // written for merchants, so shoppers get a neutral one.
      if (isPlanLimitError(err)) {
        toast.error("This store can't accept new orders right now", {
          description: "Please contact the store directly to place your order.",
        });
        return;
      }
      toast.error(err.message || "Failed to place checkout order");
      // A discount may have changed (used up, expired): re-quote it.
      queryClient.invalidateQueries({
        queryKey: discountQuoteQueryKey(storeSlug),
      });
    },
  });

  const createAdminOrderMutation = useCreateAdminOrder(adminStoreId || "");
  const updateAdminOrderMutation = useUpdateAdminOrder(
    adminStoreId || "",
    initialOrder?.id || "",
  );

  const isPreviewIframe =
    typeof window !== "undefined" && window.self !== window.top;

  // A returning shopper on this device: fill in what they typed last time.
  // Read after mount so the server render and the first client render match.
  const remembers = !isAdminMode && !initialOrder && !isPreviewIframe;
  const remembered = useRememberedCustomer(storeSlug, remembers);
  useEffect(() => {
    if (!remembered) return;
    const current = form.getValues();
    form.reset({
      ...current,
      customerName: current.customerName || remembered.customerName,
      customerPhone: current.customerPhone || remembered.customerPhone,
      customerEmail: current.customerEmail || remembered.customerEmail || "",
      customerAddress:
        current.customerAddress || remembered.customerAddress || "",
    });
    // Fill once per remembered shopper, not on every keystroke's render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remembered?.customerName, remembered?.customerPhone, form]);

  const forgetCustomer = () => {
    forgetRememberedCustomer(storeSlug);
    form.reset({
      ...form.getValues(),
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      customerAddress: "",
    });
  };

  const displayItems = useMemo(
    () => (items.length ? items : isPreviewIframe ? MOCK_PREVIEW_ITEMS : []),
    [items, isPreviewIframe],
  );

  const displaySubtotal = useMemo(
    () =>
      items.length
        ? subtotal
        : isPreviewIframe
          ? displayItems.reduce((acc, i) => acc + i.price * i.quantity, 0)
          : 0,
    [items.length, subtotal, isPreviewIframe, displayItems],
  );

  const quoteItems = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId || undefined,
        quantity: i.quantity,
      })),
    [items],
  );

  // An edited order keeps the discount it was placed with (the server keeps
  // it even if it has ended since), so show that until the code is changed.
  const keepsOrderDiscount =
    Boolean(initialOrder) &&
    appliedCode === (initialOrder?.discountCode ?? null);
  const { data: quote } = useDiscountQuote(
    storeSlug,
    { code: appliedCode ?? undefined, items: quoteItems },
    { enabled: !keepsOrderDiscount },
  );

  const appliedDiscount = useMemo<AppliedDiscount | null>(() => {
    if (keepsOrderDiscount) {
      return initialOrder && Number(initialOrder.discountAmount) > 0
        ? {
            code: initialOrder.discountCode ?? null,
            discountAmount: Number(initialOrder.discountAmount),
            isFreeDelivery: false,
            automatic: !initialOrder.discountCode,
          }
        : null;
    }
    if (!quote?.valid) return null;
    return {
      code: quote.code,
      title: quote.title,
      discountAmount: quote.discountAmount,
      isFreeDelivery: quote.isFreeDelivery,
      automatic: quote.automatic,
    };
  }, [keepsOrderDiscount, initialOrder, quote]);

  // The applied code stopped applying (e.g. items were removed).
  const discountNotice =
    appliedCode && !keepsOrderDiscount && quote && !quote.valid
      ? quote.message
      : undefined;
  // Only send a code the server currently accepts; an automatic discount
  // is applied by the server without one.
  const discountCodeToSend =
    appliedCode && (keepsOrderDiscount || quote?.valid)
      ? appliedCode
      : undefined;

  const deliveryFee = useMemo(() => {
    if (!selectedDelivery) return 0;
    if (appliedDiscount?.isFreeDelivery) return 0;
    return Number(selectedDelivery.price) || 0;
  }, [selectedDelivery, appliedDiscount?.isFreeDelivery]);

  const finalTotal = useMemo(
    () =>
      Math.max(0, displaySubtotal - (appliedDiscount?.discountAmount || 0)) +
      deliveryFee,
    [displaySubtotal, appliedDiscount?.discountAmount, deliveryFee],
  );

  const fields = useMemo(
    () => resolveCheckoutFields(fieldsConfig),
    [fieldsConfig],
  );
  // A pickup needs no address.
  const showAddress =
    fields.address.enabled &&
    selectedDelivery?.type !== DELIVERY_OPTION_TYPE.PICKUP;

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

    if (isAdminMode && adminStoreId) {
      const payload = {
        customerName: values.customerName.trim(),
        customerPhone: values.customerPhone.trim(),
        customerEmail: values.customerEmail?.trim() || undefined,
        customerAddress: showAddress
          ? values.customerAddress?.trim() || undefined
          : undefined,
        deliveryOptionId: selectedDelivery?.id,
        discountCode: discountCodeToSend,
        note: values.note?.trim() || undefined,
        paymentMethod,
        status: initialOrder?.status || ORDER_STATUS.PENDING,
        paymentStatus: initialOrder?.paymentStatus || PAYMENT_STATUS.UNPAID,
        customerCustomFields: values.customFields,
        items: displayItems.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || undefined,
          quantity: i.quantity,
        })),
      };

      if (initialOrder) {
        updateAdminOrderMutation.mutate(payload, {
          onSuccess: () => {
            toast.success("Order updated successfully");
            router.push(
              `/admin/stores/${adminStoreId}/orders/${initialOrder.id}`,
            );
          },
          onError: (err) => {
            toast.error(err.message || "Failed to update order");
          },
        });
      } else {
        createAdminOrderMutation.mutate(payload, {
          onSuccess: () => {
            toast.success("Order Created successfully");
            router.push(`/admin/stores/${adminStoreId}/orders`);
          },
          onError: (err) => {
            toast.error(err.message || "Failed to create order");
          },
        });
      }
    } else {
      const customer = {
        customerName: values.customerName.trim(),
        customerPhone: values.customerPhone.trim(),
        customerEmail: values.customerEmail?.trim() || undefined,
        customerAddress: showAddress
          ? values.customerAddress?.trim() || undefined
          : undefined,
      };
      placeOrderMutation.mutate(
        {
          customerName: values.customerName.trim(),
          customerPhone: values.customerPhone.trim(),
          customerEmail: values.customerEmail?.trim() || undefined,
          customerAddress: showAddress
            ? values.customerAddress?.trim() || undefined
            : undefined,
          deliveryOptionId: selectedDelivery?.id,
          discountCode: discountCodeToSend,
          note: values.note?.trim() || undefined,
          paymentMethod,
          items: displayItems.map((i) => ({
            productId: i.productId,
            variantId: i.variantId || undefined,
            quantity: i.quantity,
          })),
        },
        {
          // Keep the last address when this order was a pickup.
          onSuccess: () =>
            saveRememberedCustomer(storeSlug, {
              ...customer,
              customerAddress:
                customer.customerAddress ??
                loadRememberedCustomer(storeSlug)?.customerAddress,
            }),
        },
      );
    }
  };

  if (loadingLanding || loadingFields || isSuccessRedirecting) {
    return (
      <div className="min-h-screen bg-background max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  if (displayItems.length === 0 && !isAdminMode) {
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

  if (store?.meta?.disableCheckout && !isAdminMode) {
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

  return (
    <div className={`flex flex-col`}>
      {/* The admin form shows from the start, so a customer's prefilled
          details are visible before any product is added. */}
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={`max-w-2xl mx-auto py-6 w-full flex-1 space-y-6 ${isAdminMode ? "px-0" : "px-4"}`}
        >
          {isAdminMode && (
            <div className="flex items-center justify-between gap-4 pb-2">
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => router.back()}
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Back"
                  className="size-9 cursor-pointer -ml-2"
                >
                  <ArrowLeft className="size-5" />
                </Button>
                <h1 className="text-xl truncate font-heading font-bold tracking-tight text-foreground">
                  {initialOrder ? "Update order" : "Create order"}
                </h1>
              </div>

              <AdminProductSearchDialog
                storeId={adminStoreId!}
                onSelect={handleAdminAddItem}
              >
                <Button
                  type="button"
                  size="sm"
                  className="cursor-pointer shadow-sm px-5 font-medium"
                >
                  <Plus />
                  Add Products
                </Button>
              </AdminProductSearchDialog>
            </div>
          )}
          <CustomerFieldsCard
            fields={fields}
            showAddress={showAddress}
            rememberedName={remembered?.customerName}
            onForget={forgetCustomer}
          />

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
            items={quoteItems}
            appliedDiscount={appliedDiscount}
            notice={discountNotice}
            onApply={setAppliedCode}
            onRemove={() => setAppliedCode(null)}
          />

          {isAdminMode && displayItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              <p className="mb-4">No items added to the order yet.</p>
              <AdminProductSearchDialog
                storeId={adminStoreId!}
                onSelect={handleAdminAddItem}
              >
                <Button type="button" variant="secondary">
                  Browse Products
                </Button>
              </AdminProductSearchDialog>
            </div>
          ) : (
            <OrderSummaryCard
              items={displayItems}
              subtotal={displaySubtotal}
              deliveryFee={deliveryFee}
              hasDelivery={Boolean(selectedDelivery)}
              total={finalTotal}
              appliedDiscount={appliedDiscount}
              showItems={!!(fields.showCartItems || isAdminMode)}
              currency={currency}
              brandColor={brandColor}
            />
          )}

          <PaymentMethodCard
            value={paymentMethod}
            onChange={setPaymentMethod}
            instructions={isAdminMode ? null : store?.paymentInstructions}
            brandColor={brandColor}
          />

          <div className="max-w-2xl mx-auto">
            <Button
              type="submit"
              size="lg"
              disabled={
                placeOrderMutation.isPending ||
                createAdminOrderMutation.isPending ||
                updateAdminOrderMutation.isPending ||
                displayItems.length === 0
              }
              className="w-full gap-2 transition-transform active:scale-[0.99]"
              style={
                isAdminMode
                  ? {}
                  : { backgroundColor: brandColor, color: "#FFFFFF" }
              }
            >
              {isAdminMode ? (
                <Check />
              ) : (
                <ShoppingBag className="size-5 shrink-0" />
              )}
              <span>
                {isAdminMode
                  ? initialOrder
                    ? updateAdminOrderMutation.isPending
                      ? "Updating..."
                      : "Update Order"
                    : createAdminOrderMutation.isPending
                      ? "Creating..."
                      : "Create Order"
                  : placeOrderMutation.isPending
                    ? "Placing Order..."
                    : "Place Order"}
              </span>
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
