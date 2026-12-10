"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Check, PaletteIcon } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import type { StoreAppearance } from "@ordexe/shared/types/storefront";
import { DesignCard } from "../shared/DesignCard";
import { AppearanceImageDropzone } from "./AppearanceImageDropzone";
import { BRAND_COLORS, DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";

function toValidHex(color: string | undefined): string {
  return color && color.startsWith("#") && color.length === 7
    ? color
    : DEFAULT_BRAND_COLOR;
}

export function BrandCard() {
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<StoreAppearance>();

  const currentBrandColor =
    useWatch({ control, name: "brandColor" }) || DEFAULT_BRAND_COLOR;
  const bannerImageUrl = useWatch({ control, name: "bannerImage" });

  return (
    <DesignCard
      title="Brand Color & Banners"
      icon={<PaletteIcon className="size-4 text-primary" />}
    >
      <div className="space-y-5">
        <div className="space-y-3">
          <div>
            <Label className="text-xs font-semibold text-foreground block">
              Primary color
            </Label>
          </div>

          <div className="relative flex items-center w-full rounded-full bg-input/50 border border-border h-12 px-3.5 shadow-2xs focus-within:ring-3 focus-within:ring-input  transition-all">
            <div
              className="relative size-6 rounded-full border border-border/80 shadow-xs shrink-0 cursor-pointer overflow-hidden flex items-center justify-center mr-3 transition-transform hover:scale-105"
              style={{ backgroundColor: toValidHex(currentBrandColor) }}
            >
              <input
                type="color"
                value={toValidHex(currentBrandColor)}
                onChange={(e) =>
                  setValue("brandColor", e.target.value.toUpperCase(), {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                className="absolute inset-0 opacity-0 size-full cursor-pointer scale-150"
                title="Click to open visual color picker"
              />
            </div>
            <input
              type="text"
              {...register("brandColor", {
                // The API takes the same: six digits. The storefront reads no other form.
                pattern: {
                  value: /^#[0-9a-fA-F]{6}$/,
                  message: "Use a hex color like #0066FF",
                },
              })}
              placeholder="#000000"
              className="w-full bg-transparent font-mono text-sm uppercase text-foreground focus:outline-none border-none p-0"
            />
          </div>
          {errors.brandColor && (
            <p role="alert" className="text-xs text-destructive">
              {errors.brandColor.message}
            </p>
          )}

          <div className=" space-y-2.5">
            <Label className="text-xs text-subtle-foreground block">
              Presets
            </Label>
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_COLORS.map((color) => {
                const isSelected =
                  currentBrandColor?.toUpperCase() ===
                  color.value.toUpperCase();
                return (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() =>
                      setValue("brandColor", color.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    className={`rounded-full transition-all cursor-pointer shrink-0 ${
                      isSelected
                        ? "size-8 p-0.5 border-2 border-muted-foreground/60 shadow-xs flex items-center justify-center"
                        : "size-8 flex items-center justify-center hover:scale-105 shadow-2xs opacity-95 hover:opacity-100"
                    }`}
                    style={
                      !isSelected ? { backgroundColor: color.value } : undefined
                    }
                    title={color.name}
                  >
                    {isSelected ? (
                      <span
                        className="size-full rounded-full flex items-center justify-center text-white shadow-inner"
                        style={{ backgroundColor: color.value }}
                      >
                        <Check className="size-4 text-white stroke-[2.5]" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <AppearanceImageDropzone
          label="Hero Banner Image (Optional)"
          description="Wide image, about 21:9 (e.g. 2100×900); phones show a 16:9 crop."
          value={bannerImageUrl}
          onChange={(url) =>
            setValue("bannerImage", url, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          aspect="banner"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="bannerText"
              className="text-xs font-semibold text-foreground"
            >
              Top Banner Announcement Text
            </Label>
            <Input
              id="bannerText"
              {...register("bannerText")}
              className="h-10 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="bannerLink"
              className="text-xs font-semibold text-foreground"
            >
              Top Banner Link (Optional)
            </Label>
            <Input
              id="bannerLink"
              {...register("bannerLink")}
              className="h-10 text-sm"
            />
          </div>
        </div>
      </div>
    </DesignCard>
  );
}
