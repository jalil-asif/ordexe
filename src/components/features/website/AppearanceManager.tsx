/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useCallback } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useDropzone } from "react-dropzone";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PaletteIcon,
  SaveIcon,
  Image as ImageIcon,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { getAppearance, updateAppearance } from "@/services/storefront.service";
import { useImageUpload } from "@/hooks/use-media";
import type { StoreAppearance } from "@/types/storefront";

interface AppearanceManagerProps {
  storeId: string;
}

interface AppearanceImageDropzoneProps {
  storeId: string;
  label: string;
  description?: string;
  value: string | undefined;
  onChange: (url: string) => void;
  aspect?: "square" | "banner";
}

function AppearanceImageDropzone({
  storeId,
  label,
  description,
  value,
  onChange,
  aspect = "square",
}: AppearanceImageDropzoneProps) {
  const { upload, removeUploaded, uploadingFiles, isUploading } = useImageUpload(storeId, "appearance");

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!acceptedFiles || acceptedFiles.length === 0) return;
      const file = acceptedFiles[0];
      const publicUrl = await upload(file);
      if (publicUrl) {
        onChange(publicUrl);
      }
    },
    [upload, onChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/gif": [".gif"],
      "image/svg+xml": [".svg"],
    },
    multiple: false,
    disabled: isUploading,
  });

  const handleRemove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentUrl = value;
    onChange("");
    if (currentUrl && !currentUrl.startsWith("blob:")) {
      removeUploaded(currentUrl);
    }
  };

  const activeUploadingFile = uploadingFiles[0];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold text-foreground">{label}</Label>
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            className="text-xs text-destructive hover:underline font-medium flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Trash2 className="size-3.5" />
            <span>Remove image</span>
          </button>
        )}
      </div>

      {activeUploadingFile ? (
        <div
          className={`relative w-full rounded-xl overflow-hidden border border-border bg-muted/30 shadow-2xs ${
            aspect === "banner" ? "h-36 sm:h-44" : "h-36 w-36 sm:h-40 sm:w-40"
          }`}
        >
          <img
            src={activeUploadingFile.preview}
            alt="Uploading preview"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-xs">
            {activeUploadingFile.progress === "uploading" && (
              <Loader2 className="size-6 text-primary animate-spin" />
            )}
            {activeUploadingFile.progress === "done" && (
              <CheckCircle2 className="size-6 text-green-500" />
            )}
            {activeUploadingFile.progress === "error" && (
              <AlertCircle className="size-6 text-destructive" />
            )}
          </div>
        </div>
      ) : value ? (
        <div
          className={`group relative rounded-xl overflow-hidden border border-border bg-muted/30 shadow-2xs ${
            aspect === "banner" ? "w-full h-36 sm:h-44" : "h-36 w-36 sm:h-40 sm:w-40"
          }`}
        >
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleRemove}
              className="px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium flex items-center gap-1.5 shadow-md hover:bg-destructive/90 cursor-pointer transition-colors"
            >
              <Trash2 className="size-3.5" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`rounded-xl border-2 border-dashed p-5 cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2.5 text-center group ${
            aspect === "banner" ? "h-36 sm:h-40" : "h-36 w-full sm:w-64"
          } ${
            isDragActive
              ? "border-primary bg-primary/5 scale-[0.99]"
              : "border-border/80 bg-background/50 hover:bg-muted/30 hover:border-border"
          } ${isUploading ? "opacity-60 pointer-events-none" : ""}`}
        >
          <input {...getInputProps()} />
          <div
            className={`size-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isDragActive
                ? "bg-primary/10 text-primary"
                : "bg-muted/60 group-hover:bg-muted text-muted-foreground"
            }`}
          >
            {isUploading ? (
              <Loader2 className="size-4 animate-spin text-primary" />
            ) : (
              <ImageIcon className="size-4" />
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">
              {isUploading
                ? "Uploading..."
                : isDragActive
                  ? "Drop image here to upload..."
                  : "Click or drag image to upload"}
            </p>
            {description && (
              <p className="text-[11px] text-muted-foreground mt-0.5 max-w-60 mx-auto">
                {description}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const BRAND_COLORS = [
  { name: "Emerald (Default)", value: "#10B981", class: "bg-emerald-500" },
  { name: "Royal Blue", value: "#3B82F6", class: "bg-blue-500" },
  { name: "Indigo Violet", value: "#6366F1", class: "bg-indigo-500" },
  { name: "Warm Amber", value: "#F59E0B", class: "bg-amber-500" },
  { name: "Rose Red", value: "#F43F5E", class: "bg-rose-500" },
  { name: "Sleek Zinc", value: "#3F3F46", class: "bg-zinc-700" },
];

export function AppearanceManager({ storeId }: AppearanceManagerProps) {
  const queryClient = useQueryClient();

  const { data: appearance, isLoading } = useQuery({
    queryKey: ["appearance", storeId],
    queryFn: () => getAppearance(storeId),
  });

  const { control, register, handleSubmit, setValue, reset } =
    useForm<StoreAppearance>();

  useEffect(() => {
    if (appearance) {
      reset(appearance);
    }
  }, [appearance, reset]);

  const updateMutation = useMutation({
    mutationFn: (payload: Partial<StoreAppearance>) =>
      updateAppearance(storeId, payload),
    onSuccess: () => {
      toast.success("Appearance settings updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["appearance", storeId] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update appearance");
    },
  });

  const onSubmit = (data: StoreAppearance) => {
    const cleanPayload: Partial<StoreAppearance> = {
      brandColor: data.brandColor,
      backgroundColor: data.backgroundColor,
      profileImage: data.profileImage,
      storeLogo: data.storeLogo,
      description: data.description,
      bannerImage: data.bannerImage,
      bannerText: data.bannerText,
      bannerLink: data.bannerLink,
      location: data.location,
      phone: data.phone,
      currency: data.currency,
      showCategories: data.showCategories,
    };
    updateMutation.mutate(cleanPayload);
  };

  const currentBrandColor =
    useWatch({ control, name: "brandColor" }) || "#10B981";
  const showCategories =
    useWatch({ control, name: "showCategories" }) ?? true;
  const currency = useWatch({ control, name: "currency" }) || "BDT";
  const storeLogoUrl = useWatch({ control, name: "storeLogo" });
  const bannerImageUrl = useWatch({ control, name: "bannerImage" });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Brand & Colors */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <PaletteIcon className="size-4 text-primary" />
            <span>Theme & Brand Aesthetic</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Customize your storefront color scheme and brand presentation.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-foreground">
              Brand Accent Color
            </Label>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {BRAND_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setValue("brandColor", color.value)}
                  className={`h-8 px-3 rounded-md flex items-center gap-2 border text-xs font-medium transition-colors cursor-pointer ${
                    currentBrandColor === color.value
                      ? "border-primary bg-subtle font-semibold"
                      : "hover:bg-subtle/50"
                  }`}
                >
                  <span
                    className={`size-3.5 rounded-full shrink-0 ${color.class}`}
                  />
                  <span>{color.name}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-2 max-w-xs">
              <Label
                htmlFor="custom-color"
                className="text-xs text-muted-foreground whitespace-nowrap shrink-0"
              >
                Or Custom Hex:
              </Label>
              <Input
                id="custom-color"
                {...register("brandColor")}
                placeholder="#10B981"
                className="font-mono text-xs uppercase"
              />
            </div>
          </div>

          <AppearanceImageDropzone
            storeId={storeId}
            label="Store Logo"
            description="Square ratio (1:1). Recommended size 400x400px. Max 10MB."
            value={storeLogoUrl}
            onChange={(url) => setValue("storeLogo", url, { shouldValidate: true, shouldDirty: true })}
            aspect="square"
          />

          <AppearanceImageDropzone
            storeId={storeId}
            label="Hero Banner Image (Optional)"
            description="Landscape ratio (16:9 or 3:1). Max 10MB."
            value={bannerImageUrl}
            onChange={(url) => setValue("bannerImage", url, { shouldValidate: true, shouldDirty: true })}
            aspect="banner"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="bannerText"
                className="text-xs font-semibold text-foreground"
              >
                Banner Announcement Text
              </Label>
              <Input
                id="bannerText"
                {...register("bannerText")}
                placeholder="e.g. Free delivery on orders over 1000 BDT!"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="bannerLink"
                className="text-xs font-semibold text-foreground"
              >
                Banner Link (Optional)
              </Label>
              <Input
                id="bannerLink"
                {...register("bannerLink")}
                placeholder="e.g. #discounts"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bio, Contact & Localization */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3">
          <h3 className="text-base font-semibold text-foreground">
            Store Bio & Localization
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Public contact information displayed on your storefront header and
            order receipts.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="description"
              className="text-xs font-semibold text-foreground"
            >
              Store Bio / Slogan
            </Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Welcome to our online store! Quality products delivered right to your door step."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label
                htmlFor="phone"
                className="text-xs font-semibold text-foreground"
              >
                WhatsApp / Contact Phone
              </Label>
              <Input
                id="phone"
                {...register("phone")}
                placeholder="+8801700000000"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="location"
                className="text-xs font-semibold text-foreground"
              >
                Store Location / City
              </Label>
              <Input
                id="location"
                {...register("location")}
                placeholder="Dhaka, Bangladesh"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="currency"
                className="text-xs font-semibold text-foreground"
              >
                Currency Code
              </Label>
              <Select
                value={currency}
                onValueChange={(val) => setValue("currency", val)}
              >
                <SelectTrigger id="currency" className="w-full">
                  <SelectValue placeholder="BDT" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BDT">BDT (৳)</SelectItem>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                  <SelectItem value="INR">INR (₹)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <Switch
              id="show-categories"
              checked={showCategories}
              onCheckedChange={(checked) => setValue("showCategories", checked)}
            />
            <Label
              htmlFor="show-categories"
              className="text-sm font-medium cursor-pointer"
            >
              Show category filter tabs on storefront navigation
            </Label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={updateMutation.isPending}>
          <SaveIcon className="mr-2 size-4" />
          Save appearance settings
        </Button>
      </div>
    </form>
  );
}
