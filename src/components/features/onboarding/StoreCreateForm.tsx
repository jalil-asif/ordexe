"use client";

import React from "react";
import { Camera, Check, Store } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export interface BrandTheme {
  id: string;
  name: string;
  bg: string;
  text: string;
  border: string;
}

export const BRAND_THEMES: BrandTheme[] = [
  { id: "primary", name: "Ordexe Blue", bg: "bg-primary", text: "text-primary", border: "border-primary" },
  { id: "chart-2", name: "Emerald Tech", bg: "bg-chart-2", text: "text-chart-2", border: "border-chart-2" },
  { id: "chart-3", name: "Amber Gold", bg: "bg-chart-3", text: "text-chart-3", border: "border-chart-3" },
  { id: "chart-4", name: "Violet Meta", bg: "bg-chart-4", text: "text-chart-4", border: "border-chart-4" },
  { id: "destructive", name: "Crimson Bold", bg: "bg-destructive", text: "text-destructive", border: "border-destructive" },
  { id: "chart-5", name: "Slate Modern", bg: "bg-chart-5", text: "text-chart-5", border: "border-chart-5" },
];

interface StoreCreateFormProps {
  storeName: string;
  onStoreNameChange: (val: string) => void;
  phone: string;
  onPhoneChange: (val: string) => void;
  slug: string;
  onSlugChange: (val: string) => void;
  selectedTheme: BrandTheme;
  onThemeChange: (theme: BrandTheme) => void;
  onSubmit: () => void;
  isLoading?: boolean;
}

export function StoreCreateForm({
  storeName,
  onStoreNameChange,
  phone,
  onPhoneChange,
  slug,
  onSlugChange,
  selectedTheme,
  onThemeChange,
  onSubmit,
  isLoading = false,
}: StoreCreateFormProps) {
  const handleLogoUpload = () => {
    toast.success("Logo uploaded!", {
      description: "Your storefront brand mark has been updated successfully.",
    });
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-8 p-6 sm:p-10">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
          Create a new store
        </h1>
        <p className="text-sm text-muted-foreground">
          Set up your brand identity and launch your Bangladeshi Meta storefront in seconds.
        </p>
      </div>

      <div className="space-y-6">
        {/* Logo Upload Avatar */}
        <div>
          <Label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Store Logo
          </Label>
          <div className="inline-block relative">
            <button
              type="button"
              onClick={handleLogoUpload}
              className="size-20 rounded-full bg-muted border border-border flex items-center justify-center cursor-pointer hover:border-foreground/40 transition-all group shadow-2xs"
            >
              <Store className="size-8 text-muted-foreground group-hover:scale-110 transition-transform" />
            </button>
            <button
              type="button"
              onClick={handleLogoUpload}
              className="absolute bottom-0 right-0 size-7 rounded-full bg-foreground text-background flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
            >
              <Camera className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Store Name */}
        <div className="space-y-2">
          <Label htmlFor="store-name" className="text-sm font-medium">
            Store name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="store-name"
            placeholder="e.g. Khayrul Technext"
            value={storeName}
            onChange={(e) => onStoreNameChange(e.target.value)}
            className="h-11 px-3.5 text-base sm:text-sm"
          />
        </div>

        {/* Phone Number with Bangladeshi +880 Prefix */}
        <div className="space-y-2">
          <Label htmlFor="phone-number" className="text-sm font-medium">
            Phone <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center">
            <span className="h-11 px-3.5 bg-muted border border-r-0 border-input rounded-l-lg flex items-center text-sm font-semibold text-foreground select-none shrink-0">
              +880
            </span>
            <Input
              id="phone-number"
              placeholder="1712-345678"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              className="h-11 rounded-l-none px-3.5 text-base sm:text-sm font-mono"
            />
          </div>
        </div>

        {/* Store Slug / URL */}
        <div className="space-y-2">
          <Label htmlFor="store-slug" className="text-sm font-medium">
            Store link <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center">
            <span className="h-11 px-3.5 bg-muted border border-r-0 border-input rounded-l-lg flex items-center text-xs sm:text-sm text-muted-foreground select-none shrink-0">
              ordexe.store/
            </span>
            <Input
              id="store-slug"
              placeholder="khayrultechnext"
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              className="h-11 rounded-l-none px-3.5 text-base sm:text-sm font-mono lowercase"
            />
          </div>
        </div>

        {/* Theme Accent Color Swatches */}
        <div className="space-y-3">
          <Label className="text-sm font-medium block">
            Theme accent color
          </Label>
          <div className="flex items-center gap-3 flex-wrap">
            {BRAND_THEMES.map((theme) => {
              const isSelected = selectedTheme.id === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onThemeChange(theme)}
                  aria-label={theme.name}
                  className={`size-9 rounded-full ${theme.bg} flex items-center justify-center cursor-pointer transition-all ${
                    isSelected
                      ? "ring-2 ring-ring ring-offset-2 ring-offset-background scale-105"
                      : "hover:scale-105 opacity-90 hover:opacity-100"
                  }`}
                >
                  {isSelected && (
                    <Check className="size-4 text-background dark:text-foreground drop-shadow-xs font-bold" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-4">
          <Button
            size="lg"
            variant="default"
            onClick={onSubmit}
            disabled={!storeName.trim() || isLoading}
            className="w-full sm:w-auto min-w-36 h-12 px-8 font-semibold text-base cursor-pointer"
          >
            {isLoading ? "Creating..." : "Create Storefront"}
          </Button>
        </div>
      </div>
    </div>
  );
}
