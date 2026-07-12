"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PhoneIcon,
  TagIcon,
  CheckCircleIcon,
  ShoppingBagIcon,
} from "lucide-react";
import {
  useCartStore,
  useStoreCartItems,
  useStoreCartTotalPrice,
} from "@/store/use-cart-store";
import {
  placeCheckoutOrder,
  validateDiscountCode,
  getPublicCheckoutConfig,
  getPublicLandingData,
} from "@/services/storefront.service";
import type { ValidateDiscountResponse } from "@/types/storefront";
import { Card, CardContent } from "@/components/ui/card";

interface CheckoutClientProps {
  storeSlug: string;
}

interface CheckoutFormValues {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  note?: string;
  customFields?: Record<string, string>;
}

export function CheckoutClient({ storeSlug }: CheckoutClientProps) {
  const router = useRouter();
  const items = useStoreCartItems(storeSlug);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = useStoreCartTotalPrice(storeSlug);

  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);

  const { data: landingData, isLoading: loadingLanding } = useQuery({
    queryKey: ["public-landing", storeSlug],
    queryFn: () => getPublicLandingData(storeSlug),
    staleTime: 60 * 1000,
  });

  const { data: fieldsConfig = [], isLoading: loadingFields } = useQuery({
    queryKey: ["checkout-config", storeSlug],
    queryFn: () => getPublicCheckoutConfig(storeSlug),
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

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>();

  const validateMutation = useMutation({
    mutationFn: () =>
      validateDiscountCode(storeSlug, {
        code: discountCode.trim(),
        subtotal,
        itemsCount: items.reduce((acc, i) => acc + i.quantity, 0),
      }),
    onSuccess: (data: ValidateDiscountResponse) => {
      setAppliedDiscount({
        code: discountCode.trim().toUpperCase(),
        discountAmount: data.discountAmount || 0,
      });
      toast.success("Discount code applied!");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Invalid or expired discount code");
    },
  });

  const placeOrderMutation = useMutation({
    mutationFn: (values: CheckoutFormValues) =>
      placeCheckoutOrder(storeSlug, {
        customerName: values.customerName.trim(),
        customerPhone: values.customerPhone.trim(),
        customerEmail: values.customerEmail?.trim() || undefined,
        discountCode: appliedDiscount?.code,
        note: values.note?.trim() || undefined,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || undefined,
          quantity: i.quantity,
        })),
      }),
    onSuccess: (data) => {
      toast.success("Order confirmed! Opening WhatsApp...");
      clearCart(storeSlug);
      router.push(`/${storeSlug}`);
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank");
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to place checkout order");
    },
  });

  const onSubmit = (values: CheckoutFormValues) => {
    if (items.length === 0) {
      toast.error("Your shopping bag is empty");
      return;
    }
    placeOrderMutation.mutate(values);
  };

  const finalTotal = Math.max(
    0,
    subtotal - (appliedDiscount?.discountAmount || 0),
  );

  const nameField = fieldsConfig.find(
    (f) =>
      f.fieldKey === "name" ||
      (f.fieldType === "TEXT" && f.label?.toLowerCase().includes("name")),
  );
  const phoneField = fieldsConfig.find(
    (f) => f.fieldKey === "phone" || f.fieldType === "PHONE",
  );
  const emailField = fieldsConfig.find(
    (f) => f.fieldKey === "email" || f.fieldType === "EMAIL",
  );
  const noteField = fieldsConfig.find(
    (f) => f.fieldKey === "note" || f.fieldType === "TEXTAREA",
  );

  const cleanLabel = (label?: string, fallback = "") =>
    (label || fallback).replace(/\s*\*+\s*$/, "");

  const isNameEnabled = nameField?.isEnabled ?? true;
  const isNameRequired = nameField?.isRequired ?? true;
  const nameLabel = cleanLabel(nameField?.label, "Full Name");

  const isPhoneEnabled = phoneField?.isEnabled ?? true;
  const isPhoneRequired = phoneField?.isRequired ?? true;
  const phoneLabel = cleanLabel(phoneField?.label, "WhatsApp Phone Number");

  const isEmailEnabled = emailField?.isEnabled ?? true;
  const isEmailRequired = emailField?.isRequired ?? false;
  const emailLabel = cleanLabel(emailField?.label, "Email Address");

  const isNoteEnabled = noteField?.isEnabled ?? true;
  const isNoteRequired = noteField?.isRequired ?? false;
  const noteLabel = cleanLabel(
    noteField?.label,
    "Delivery Notes / Special Instructions",
  );

  if (loadingLanding || loadingFields) {
    return (
      <div className="min-h-screen bg-background max-w-2xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 text-center space-y-4">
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
      {/* Main Form Content */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-2xl mx-auto px-4 py-6 w-full flex-1 space-y-6"
      >
        {/* Customer Identification Box */}
        <Card>
          <CardContent>
            <div className="border-b border-border pb-2 mb-3">
              <h4 className="font-semibold text-base">
                Customer Identification
              </h4>
            </div>

            <div className="space-y-4 pt-1">
              {isNameEnabled && (
                <div className="space-y-1.5">
                  <Label htmlFor="customerName">
                    {nameLabel}{" "}
                    {isNameRequired && (
                      <span className="text-destructive">*</span>
                    )}
                  </Label>
                  <Input
                    id="customerName"
                    {...register("customerName", {
                      required: isNameRequired
                        ? `${nameLabel} is required`
                        : false,
                    })}
                    placeholder={`Enter ${nameLabel.toLowerCase()}`}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.customerName.message}
                    </p>
                  )}
                </div>
              )}

              {isPhoneEnabled && (
                <div className="space-y-1.5">
                  <Label htmlFor="customerPhone">
                    {phoneLabel}{" "}
                    {isPhoneRequired && (
                      <span className="text-destructive">*</span>
                    )}
                  </Label>
                  <Input
                    id="customerPhone"
                    {...register("customerPhone", {
                      required: isPhoneRequired
                        ? `${phoneLabel} is required`
                        : false,
                    })}
                    placeholder="+8801700000000"
                  />
                  {errors.customerPhone && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.customerPhone.message}
                    </p>
                  )}
                </div>
              )}

              {isEmailEnabled && (
                <div className="space-y-1.5">
                  <Label htmlFor="customerEmail">
                    {emailLabel}{" "}
                    {isEmailRequired && (
                      <span className="text-destructive">*</span>
                    )}
                  </Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    {...register("customerEmail", {
                      required: isEmailRequired
                        ? `${emailLabel} is required`
                        : false,
                    })}
                    placeholder="john@example.com"
                  />
                  {errors.customerEmail && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.customerEmail.message}
                    </p>
                  )}
                </div>
              )}

              {isNoteEnabled && (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="note"
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    {noteLabel}{" "}
                    {isNoteRequired && (
                      <span className="text-destructive">*</span>
                    )}
                  </Label>
                  <Textarea
                    id="note"
                    {...register("note", {
                      required: isNoteRequired
                        ? `${noteLabel} is required`
                        : false,
                    })}
                    placeholder="e.g. Please call before arriving or exact instructions"
                    className="min-h-20"
                  />
                  {errors.note && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.note.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Discount Code Input Box */}
        <Card>
          <CardContent>
            <Label htmlFor="coupon" className="mb-2">
              <TagIcon className="size-4 text-primary" />
              Have a Discount Coupon?
            </Label>
            {appliedDiscount ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <CheckCircleIcon className="size-5 shrink-0" />
                  <span>
                    {appliedDiscount.code} applied! (-
                    {appliedDiscount.discountAmount.toLocaleString()} {currency}
                    )
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setAppliedDiscount(null)}
                  className="text-xs hover:bg-transparent text-destructive font-semibold"
                >
                  Remove
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Input
                  id="coupon"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  placeholder="Enter coupon code..."
                  className="uppercase font-mono text-sm flex-1 bg-background"
                />
                <Button
                  type="button"
                  onClick={() => validateMutation.mutate()}
                  disabled={!discountCode.trim() || validateMutation.isPending}
                  variant="secondary"
                >
                  Apply
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Summary Box */}
        <div className="p-6 rounded-2xl border border-border bg-card shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h5 className="font-semibold text-base text-foreground flex items-center gap-2">
              <ShoppingBagIcon
                className="size-4"
                style={{ color: brandColor }}
              />
              <span>
                Summary ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
              </span>
            </h5>
            <Link
              href={`/${storeSlug}/cart`}
              className="text-xs font-semibold underline"
              style={{ color: brandColor }}
            >
              Edit bag
            </Link>
          </div>

          <div className="space-y-2 text-sm pt-1">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal:</span>
              <span className="font-medium text-foreground">
                {subtotal.toLocaleString()} {currency}
              </span>
            </div>
            {appliedDiscount && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Discount ({appliedDiscount.code}):</span>
                <span>
                  -{appliedDiscount.discountAmount.toLocaleString()} {currency}
                </span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base sm:text-lg pt-3 border-t border-border text-foreground">
              <span>Total Payable:</span>
              <span style={{ color: brandColor }}>
                {finalTotal.toLocaleString()} {currency}
              </span>
            </div>
          </div>
        </div>
        <div className="max-w-2xl mx-auto">
          <Button
            type="submit"
            size="lg"
            disabled={placeOrderMutation.isPending || items.length === 0}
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
    </div>
  );
}
