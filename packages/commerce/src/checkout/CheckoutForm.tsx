"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  useDiscountQuote,
  usePublicCheckoutConfig,
  usePublicLanding,
} from "@ordexe/shared/storefront-api/hooks";
import {
  DEFAULT_PAYMENT_METHOD,
  type PaymentMethod,
} from "@ordexe/shared/types/order";
import {
  DELIVERY_OPTION_TYPE,
  type CheckoutField,
  type DeliveryOption,
  type PublicLandingData,
} from "@ordexe/shared/types/storefront";
import { resolveCheckoutFields } from "./checkout-fields";
import { CustomerFieldsCard } from "./CustomerFieldsCard";
import { DiscountCodeCard, type AppliedDiscount } from "./DiscountCodeCard";
import { OrderSummaryCard } from "./OrderSummaryCard";
import { DeliveryOptionsCard } from "./DeliveryOptionsCard";
import { PaymentMethodCard } from "./PaymentMethodCard";

export interface CheckoutFormValues {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  note?: string;
  customFields?: Record<string, string>;
  deliveryOptionId?: string;
}

/** One line of the order, from the shopper's bag or the admin's picks. */
export interface CheckoutLineItem {
  productId: string;
  variantId?: string;
  name: string;
  variantName?: string;
  price: number;
  quantity: number;
  image?: string;
}

/** A shopper's details saved on this device from their last order. */
export interface RememberedDetails {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
}

/** What the form hands back on submit, trimmed and ready to send. */
export interface CheckoutSubmitPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  deliveryOptionId?: string;
  discountCode?: string;
  note?: string;
  paymentMethod: PaymentMethod;
  customerCustomFields?: Record<string, string>;
  items: { productId: string; variantId?: string; quantity: number }[];
}

interface CheckoutFormProps {
  storeSlug: string;
  initialLanding?: PublicLandingData | null;
  initialCheckoutConfig?: CheckoutField[] | null;
  items: CheckoutLineItem[];
  /** Above the cards, e.g. the admin title and "Add products". */
  header?: ReactNode;
  /** Shown instead of the summary while there are no items. */
  emptyItems?: ReactNode;
  /** List every item even when the store hides them at checkout. */
  alwaysShowItems?: boolean;
  /** Show the store's "How to pay" note under the payment method. */
  showPaymentInstructions?: boolean;
  /** The "Edit bag" link in the summary. */
  cartHref?: string;
  initialValues?: Partial<CheckoutFormValues>;
  initialPaymentMethod?: PaymentMethod;
  initialDelivery?: DeliveryOption | null;
  /**
   * An edited order keeps the discount it was placed with (the server keeps
   * it even if it has ended since), until the code is changed.
   */
  orderDiscount?: { code: string | null; amount: number };
  /** Details filled in from this device's last order, if any. */
  rememberedCustomer?: RememberedDetails | null;
  onForgetCustomer?: () => void;
  submitLabel: string;
  submitIcon: ReactNode;
  /** Paint the submit button in the store's brand colour. */
  brandedSubmit?: boolean;
  isSubmitting: boolean;
  className?: string;
  onSubmit: (payload: CheckoutSubmitPayload) => void;
}

/**
 * The checkout form shared by the storefront and the dashboard's order
 * form: customer details, delivery, discount, summary and payment. Where
 * the items come from and what happens on submit belong to the caller.
 */
export function CheckoutForm({
  storeSlug,
  initialLanding,
  initialCheckoutConfig,
  items,
  header,
  emptyItems,
  alwaysShowItems,
  showPaymentInstructions,
  cartHref,
  initialValues,
  initialPaymentMethod,
  initialDelivery,
  orderDiscount,
  rememberedCustomer,
  onForgetCustomer,
  submitLabel,
  submitIcon,
  brandedSubmit,
  isSubmitting,
  className,
  onSubmit,
}: CheckoutFormProps) {
  // The code the shopper applied; the amount always comes from a server quote.
  const [appliedCode, setAppliedCode] = useState<string | null>(
    orderDiscount?.code ?? null,
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialPaymentMethod ?? DEFAULT_PAYMENT_METHOD,
  );
  const [selectedDelivery, setSelectedDelivery] =
    useState<DeliveryOption | null>(initialDelivery ?? null);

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
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      customerAddress: "",
      note: "",
      ...initialValues,
    },
  });

  // A returning shopper on this device: fill in what they typed last time,
  // without overwriting anything already typed.
  useEffect(() => {
    if (!rememberedCustomer) return;
    const current = form.getValues();
    form.reset({
      ...current,
      customerName: current.customerName || rememberedCustomer.customerName,
      customerPhone: current.customerPhone || rememberedCustomer.customerPhone,
      customerEmail:
        current.customerEmail || rememberedCustomer.customerEmail || "",
      customerAddress:
        current.customerAddress || rememberedCustomer.customerAddress || "",
    });
    // Fill once per remembered shopper, not on every keystroke's render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rememberedCustomer?.customerName, rememberedCustomer?.customerPhone, form]);

  const forgetCustomer = () => {
    onForgetCustomer?.();
    form.reset({
      ...form.getValues(),
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      customerAddress: "",
    });
  };

  const subtotal = useMemo(
    () => items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    [items],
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

  const keepsOrderDiscount =
    Boolean(orderDiscount) && appliedCode === (orderDiscount?.code ?? null);
  const { data: quote } = useDiscountQuote(
    storeSlug,
    { code: appliedCode ?? undefined, items: quoteItems },
    { enabled: !keepsOrderDiscount },
  );

  const appliedDiscount = useMemo<AppliedDiscount | null>(() => {
    if (keepsOrderDiscount) {
      return orderDiscount && orderDiscount.amount > 0
        ? {
            code: orderDiscount.code,
            discountAmount: orderDiscount.amount,
            isFreeDelivery: false,
            automatic: !orderDiscount.code,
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
  }, [keepsOrderDiscount, orderDiscount, quote]);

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

  const total =
    Math.max(0, subtotal - (appliedDiscount?.discountAmount || 0)) +
    deliveryFee;

  const fields = useMemo(
    () => resolveCheckoutFields(fieldsConfig),
    [fieldsConfig],
  );
  // A pickup needs no address.
  const showAddress =
    fields.address.enabled &&
    selectedDelivery?.type !== DELIVERY_OPTION_TYPE.PICKUP;

  const submit = (values: CheckoutFormValues) => {
    if (items.length === 0) {
      toast.error("Your shopping bag is empty");
      return;
    }
    onSubmit({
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
      customerCustomFields: values.customFields,
      items: quoteItems,
    });
  };

  if (loadingLanding || loadingFields) {
    return <CheckoutSkeleton />;
  }

  return (
    <div className="flex flex-col">
      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(submit)}
          className={`max-w-2xl mx-auto py-6 w-full flex-1 space-y-6 ${className ?? ""}`}
        >
          {header}

          <CustomerFieldsCard
            fields={fields}
            showAddress={showAddress}
            rememberedName={rememberedCustomer?.customerName}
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

          {items.length === 0 && emptyItems ? (
            emptyItems
          ) : (
            <OrderSummaryCard
              items={items}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              hasDelivery={Boolean(selectedDelivery)}
              total={total}
              appliedDiscount={appliedDiscount}
              showItems={Boolean(fields.showCartItems || alwaysShowItems)}
              currency={currency}
              brandColor={brandColor}
              cartHref={cartHref}
            />
          )}

          <PaymentMethodCard
            value={paymentMethod}
            onChange={setPaymentMethod}
            instructions={
              showPaymentInstructions ? store?.paymentInstructions : null
            }
            brandColor={brandColor}
          />

          <div className="max-w-2xl mx-auto">
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting || items.length === 0}
              className="w-full gap-2 transition-transform active:scale-[0.99]"
              style={
                brandedSubmit
                  ? { backgroundColor: brandColor, color: "#FFFFFF" }
                  : undefined
              }
            >
              {submitIcon}
              <span>{submitLabel}</span>
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-background max-w-2xl mx-auto px-4 py-8 space-y-6">
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
    </div>
  );
}
