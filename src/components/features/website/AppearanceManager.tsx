/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useEffect, useCallback } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useDropzone } from "react-dropzone";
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
  User,
  PaletteIcon,
  SlidersHorizontal,
  SaveIcon,
  Image as ImageIcon,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Check,
  Upload,
} from "lucide-react";
import { useAppearance, useUpdateAppearance } from "@/hooks/use-website-design";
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
  className?: string;
}

function AppearanceImageDropzone({
  storeId,
  label,
  description,
  value,
  onChange,
  aspect = "square",
  className,
}: AppearanceImageDropzoneProps) {
  const { upload, removeUploaded, uploadingFiles, isUploading } =
    useImageUpload(storeId, "appearance");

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
    <div className={`${className ?? ""} space-y-2.5`}>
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
          className={`relative w-full overflow-hidden border border-border bg-muted/30 shadow-2xs ${
            aspect === "banner"
              ? "h-36 sm:h-44"
              : "h-36 w-36 sm:h-40 sm:w-40 rounded-full"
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
          {...getRootProps()}
          className={`group relative overflow-hidden border border-border bg-muted/30 shadow-2xs cursor-pointer ${
            aspect === "banner"
              ? "w-full h-36 sm:h-44 rounded-xl"
              : "h-36 w-36 sm:h-40 sm:w-40 rounded-full"
          }`}
        >
          <input {...getInputProps()} />
          <img src={value} alt={label} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-1.5 shadow-md hover:bg-primary/90 transition-colors">
              <Upload className="size-3.5" />
              <span>Upload image</span>
            </span>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed p-5 cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2.5 text-center group ${
            aspect === "banner"
              ? "h-36 sm:h-40 rounded-xl"
              : "h-36 w-36 rounded-full"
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
  { name: "Royal Blue", value: "#0066FF" },
  { name: "Indigo Violet", value: "#6366F1" },
  { name: "Emerald", value: "#10B981" },
  { name: "Sleek Cyan", value: "#06B6D4" },
  { name: "Rose Red", value: "#F43F5E" },
  { name: "Sleek Zinc", value: "#3F3F46" },
];

export function AppearanceManager({ storeId }: AppearanceManagerProps) {
  const { appearance, isLoading } = useAppearance(storeId);

  const { control, register, handleSubmit, setValue, reset } =
    useForm<StoreAppearance>();

  useEffect(() => {
    if (appearance) {
      reset(appearance);
    }
  }, [appearance, reset]);

  const updateMutation = useUpdateAppearance(storeId, {
    onSuccess: () => {
      toast.success("Appearance settings updated successfully!");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update appearance");
    },
  });

  const onSubmit = (data: StoreAppearance) => {
    const cleanPayload: Partial<StoreAppearance> = {
      name: data.name?.trim(),
      profileImage: data.profileImage || data.storeLogo,
      storeLogo: data.storeLogo || data.profileImage,
      phone: data.phone?.trim(),
      location: data.location?.trim(),
      currency: data.currency || "BDT",
      description: data.description?.trim(),
      brandColor: data.brandColor || "#10B981",
      bannerImage: data.bannerImage,
      bannerText: data.bannerText?.trim(),
      bannerLink: data.bannerLink?.trim(),
      showCategories: data.showCategories ?? true,
    };
    updateMutation.mutate(cleanPayload);
  };

  const currentBrandColor =
    useWatch({ control, name: "brandColor" }) || "#10B981";
  const showCategories = useWatch({ control, name: "showCategories" }) ?? true;
  const currency = useWatch({ control, name: "currency" }) || "BDT";
  const profileImageUrl = useWatch({ control, name: "profileImage" });
  const storeLogoUrl = useWatch({ control, name: "storeLogo" });
  const bannerImageUrl = useWatch({ control, name: "bannerImage" });

  const activeAvatarUrl = profileImageUrl || storeLogoUrl;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* 1. Profile Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <User className="size-4 text-primary" />
            <span>Profile</span>
          </h3>
        </div>

        <div className="space-y-5">
          <AppearanceImageDropzone
            storeId={storeId}
            label="Upload"
            description="Max 1MB."
            value={activeAvatarUrl}
            onChange={(url) => {
              setValue("profileImage", url, {
                shouldValidate: true,
                shouldDirty: true,
              });
              setValue("storeLogo", url, {
                shouldValidate: true,
                shouldDirty: true,
              });
            }}
            aspect="square"
          />

          <div className="space-y-1.5">
            <Label
              htmlFor="name"
              className="text-xs font-semibold text-foreground"
            >
              Store Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              {...register("name", { required: true })}
              placeholder="e.g. WaveMart"
              className="h-10 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="phone"
                className="text-xs font-semibold text-foreground"
              >
                WhatsApp Number
              </Label>
              <Input
                id="phone"
                {...register("phone")}
                placeholder="+8801700000000"
                className="h-10 font-mono text-sm"
              />
            </div>
            <div className="space-y-1.5">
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
                className="h-10 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="currency"
                className="text-xs font-semibold text-foreground"
              >
                Currency
              </Label>
              <Select
                value={currency}
                onValueChange={(val) =>
                  setValue("currency", val, { shouldDirty: true })
                }
              >
                <SelectTrigger id="currency" className="w-full h-10 text-sm">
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

          <div className="space-y-1.5">
            <Label
              htmlFor="description"
              className="text-xs font-semibold text-foreground"
            >
              Description
            </Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="online shopping on phone buy sell business digital web banner application money advertising..."
              className="min-h-24 text-sm resize-y"
            />
          </div>
        </div>
      </div>

      {/* 2. Brand Color & Banners Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <PaletteIcon className="size-4 text-primary" />
            <span>Brand Color & Banners</span>
          </h3>
        </div>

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
                style={{
                  backgroundColor:
                    currentBrandColor &&
                    currentBrandColor.startsWith("#") &&
                    currentBrandColor.length === 7
                      ? currentBrandColor
                      : "#10B981",
                }}
              >
                <input
                  type="color"
                  value={
                    currentBrandColor &&
                    currentBrandColor.startsWith("#") &&
                    currentBrandColor.length === 7
                      ? currentBrandColor
                      : "#10B981"
                  }
                  onChange={(e) =>
                    setValue("brandColor", e.target.value.toUpperCase(), {
                      shouldDirty: true,
                    })
                  }
                  className="absolute inset-0 opacity-0 size-full cursor-pointer scale-150"
                  title="Click to open visual color picker"
                />
              </div>
              <input
                type="text"
                {...register("brandColor")}
                placeholder="#000000"
                onChange={(e) =>
                  setValue("brandColor", e.target.value, {
                    shouldDirty: true,
                  })
                }
                className="w-full bg-transparent font-mono text-sm uppercase text-foreground focus:outline-none border-none p-0"
              />
            </div>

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
                        })
                      }
                      className={`rounded-full transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? "size-8 p-0.5 border-2 border-muted-foreground/60 shadow-xs flex items-center justify-center"
                          : "size-8 flex items-center justify-center hover:scale-105 shadow-2xs opacity-95 hover:opacity-100"
                      }`}
                      style={
                        !isSelected
                          ? { backgroundColor: color.value }
                          : undefined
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
            storeId={storeId}
            label="Hero Banner Image (Optional)"
            description="Landscape ratio (16:9 or 3:1). Max 10MB."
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
                placeholder="e.g. Free delivery on orders over 1000 BDT!"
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
                placeholder="e.g. #discounts or /category/sale"
                className="h-10 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Advanced Options Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-primary" />
            <span>Advanced Options</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure navigation layout and interactive features for your
            storefront.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 py-1">
          <div>
            <Label
              htmlFor="show-categories"
              className="text-sm font-semibold text-foreground block cursor-pointer"
            >
              Show Category Navigation Tabs
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enable or disable category filter tabs on top of your storefront
              navigation bar.
            </p>
          </div>
          <Switch
            id="show-categories"
            checked={showCategories}
            onCheckedChange={(checked) =>
              setValue("showCategories", checked, { shouldDirty: true })
            }
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          size="lg"
          disabled={updateMutation.isPending}
          className="cursor-pointer font-semibold shadow-sm"
        >
          {updateMutation.isPending ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <SaveIcon className="mr-2 size-4" />
          )}
          Save Appearance Settings
        </Button>
      </div>
    </form>
  );
}
