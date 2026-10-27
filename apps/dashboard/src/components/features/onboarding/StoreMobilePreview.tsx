"use client";

import { ShoppingCart } from "lucide-react";
import { useFormContext } from "react-hook-form";
import type { StoreFormValues } from "@/schemas/onboarding.schema";
import { useOnboardingStore } from "@/store/use-onboarding-store";
import Image from "next/image";
import { formatStoreAddress } from "@ordexe/shared/lib/storefront-host";

export function StoreMobilePreview() {
  const { watch } = useFormContext<StoreFormValues>();
  const { currencySymbol, logoPreview } = useOnboardingStore();

  const name = watch("name");
  const slug = watch("slug");
  const brandColor = watch("brandColor");

  const displayName = name?.trim() || "Blue Sky Shop";
  const displaySlug = slug?.trim() || "blue-sky-shop";
  const safeBrandColor = brandColor || "#0066FF";

  return (
    <div className="hidden lg:flex lg:col-span-6 bg-muted/30 p-8 sm:p-12 flex-col items-center justify-center relative overflow-hidden border-l border-border min-h-160">
      {/* Subtle background glow reactive to selected theme */}
      <div
        className={`absolute -top-20 -right-20 size-72 rounded-full opacity-10 blur-3xl pointer-events-none transition-all duration-500`}
        style={{ backgroundColor: safeBrandColor }}
      />
      <div className="absolute -bottom-20 -left-20 size-72 rounded-full bg-chart-1 opacity-10 blur-3xl pointer-events-none" />

      {/* Smartphone Device Mockup Frame */}
      <div className="w-75 bg-card border border-border rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col relative h-140 z-10 transition-all duration-300">
        {/* Store Banner Area */}
        <div
          className={`h-24 relative flex items-end justify-center pb-0 transition-colors duration-300`}
          style={{ backgroundColor: `${safeBrandColor}26` }}
        >
          {/* Overlapping Round Logo */}
          <div className="size-16 rounded-full bg-card border-2 border-border shadow-md flex items-center justify-center -mb-8 z-10 text-foreground overflow-hidden">
            {logoPreview ? (
              <Image
                src={logoPreview}
                alt="Logo"
                className="w-full h-full object-cover"
                width={64}
                height={64}
              />
            ) : (
              <ShoppingCart
                className={`size-7 transition-colors duration-300`}
                style={{ color: safeBrandColor }}
              />
            )}
          </div>
        </div>

        {/* Store Info */}
        <div className="pt-10 px-4 text-center space-y-1">
          <h2 className="font-heading font-bold text-lg text-foreground truncate">
            {displayName}
          </h2>
          <p className="text-xs text-muted-foreground font-mono truncate">
            {formatStoreAddress(displaySlug)}
          </p>
        </div>

        {/* Dummy Product Cards Skeletons */}
        <div className="p-4 space-y-2.5 flex-1 overflow-y-auto mt-2">
          {/* Product 1 */}
          <div className="bg-muted/40 rounded-xl p-2.5 flex items-center gap-3 border border-border/60">
            <div className="size-12 rounded-lg bg-muted shrink-0" />
            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="h-3.5 w-3/4 bg-muted-foreground/20 rounded-md" />
              <div className="h-3 w-1/2 bg-muted-foreground/10 rounded-md" />
            </div>
            <div
              className={`text-xs font-bold shrink-0`}
              style={{ color: safeBrandColor }}
            >
              {currencySymbol}1,250
            </div>
          </div>

          {/* Product 2 */}
          <div className="bg-muted/40 rounded-xl p-2.5 flex items-center gap-3 border border-border/60">
            <div className="size-12 rounded-lg bg-muted shrink-0" />
            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="h-3.5 w-2/3 bg-muted-foreground/20 rounded-md" />
              <div className="h-3 w-1/3 bg-muted-foreground/10 rounded-md" />
            </div>
            <div
              className={`text-xs font-bold shrink-0`}
              style={{ color: safeBrandColor }}
            >
              {currencySymbol}850
            </div>
          </div>

          {/* Product 3 */}
          <div className="bg-muted/40 rounded-xl p-2.5 flex items-center gap-3 border border-border/60">
            <div className="size-12 rounded-lg bg-muted shrink-0" />
            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="h-3.5 w-4/5 bg-muted-foreground/20 rounded-md" />
              <div className="h-3 w-2/5 bg-muted-foreground/10 rounded-md" />
            </div>
            <div
              className={`text-xs font-bold shrink-0`}
              style={{ color: safeBrandColor }}
            >
              {currencySymbol}2,400
            </div>
          </div>
        </div>

        {/* Live Bottom Cart Floating Bar */}
        <div className="p-4">
          <div
            className={`w-full text-white rounded-xl py-3 px-4 flex items-center justify-between text-xs font-semibold`}
            style={{ backgroundColor: safeBrandColor }}
          >
            <span className="size-5 rounded-full bg-background/20 flex items-center justify-center text-[10px]">
              1
            </span>
            <span>View Cart</span>
            <span>{currencySymbol}1,250</span>
          </div>
        </div>
      </div>
    </div>
  );
}
