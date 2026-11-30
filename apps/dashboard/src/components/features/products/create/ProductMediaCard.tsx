/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { useDropzone } from "react-dropzone";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  Link as LinkIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { formatNumber } from "@ordexe/shared/lib/format";
import { PlanLockedButton } from "@/components/features/billing/PlanLockedButton";
import { useStoreEntitlements } from "@/hooks/use-billing";
import { useImageUpload } from "@/hooks/use-media";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";

interface ProductMediaCardsProps {
  storePublicId: string;
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
  /** The photos this product had when the form opened; 0 for a new one. */
  savedImages?: number;
}

export function ProductMediaCards({
  storePublicId,
  setValue,
  watch,
  savedImages = 0,
}: ProductMediaCardsProps) {
  const images = watch("images") || [];
  const links = watch("links") || [];
  const { uploadMultiple, uploadingFiles, isUploading } =
    useImageUpload(storePublicId, "products");
  const showUpgrade = useUpgradePrompt(storePublicId);

  // The plan's photos, store-wide: the others, plus the ones in this form.
  // Variants' photos count too, but only once saved; the API checks on save.
  const photos = useStoreEntitlements(storePublicId).data?.usage["max-images"];
  const limit = photos?.limit ?? null;
  const used = photos ? photos.current - savedImages + images.length : 0;
  const left = limit === null ? null : Math.max(0, limit - used);
  const limitMessage = `Your plan allows ${formatNumber(limit ?? 0)} product photos in the store. Remove some, or upgrade for unlimited photos.`;

  // Handle image selection via dropzone → upload to R2
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!acceptedFiles || acceptedFiles.length === 0) return;
      // Refused before uploading: on save the API would refuse them anyway.
      if (left !== null && acceptedFiles.length > left) {
        showUpgrade("Plan limit reached", limitMessage);
        return;
      }

      const uploadedUrls = await uploadMultiple(acceptedFiles);

      if (uploadedUrls.length) {
        const newImages = uploadedUrls.map((url) => ({
          url,
          alt: "",
        }));
        setValue("images", [...images, ...newImages], { shouldValidate: true });
      }
    },
    [images, setValue, uploadMultiple, left, showUpgrade, limitMessage],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/gif": [".gif"],
    },
    multiple: true,
    disabled: isUploading,
  });

  // The file stays in R2: the product may not be saved without it.
  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    setValue("images", updated, { shouldValidate: true });
  };

  // The marked cover, or else the first image, as the API picks it.
  const coverIndex = Math.max(
    images.findIndex((img) => img.collectionIdentifier),
    0,
  );

  const makeCover = (index: number) => {
    const updated = images.map((img, i) => ({
      ...img,
      collectionIdentifier: i === index,
    }));
    setValue("images", updated, { shouldValidate: true });
  };

  // Links Handlers
  const addLink = () => {
    setValue("links", [...links, { url: "", title: "" }], {
      shouldValidate: true,
    });
  };

  const updateLink = (index: number, field: "url" | "title", val: string) => {
    const updated = [...links];
    updated[index] = { ...updated[index], [field]: val };
    setValue("links", updated, { shouldValidate: true });
  };

  const removeLink = (index: number) => {
    const updated = links.filter((_, i) => i !== index);
    setValue("links", updated, { shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      {/* Images Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground tracking-tight">
            Images
          </h2>
          {limit !== null && (
            <p className="text-xs text-muted-foreground">
              {formatNumber(used)} of {formatNumber(limit)} photos used in this store
            </p>
          )}
        </div>

        {/* Dropzone, or the plan's limit once it's used up */}
        {left === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-border/80 bg-background/50 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <p className="text-sm text-muted-foreground">{limitMessage}</p>
            <PlanLockedButton
              storePublicId={storePublicId}
              title="Plan limit reached"
              message={limitMessage}
              className="shrink-0"
            >
              <span>Add photos</span>
            </PlanLockedButton>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 cursor-pointer transition-all duration-200 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left group ${
              isDragActive
                ? "border-primary bg-primary/5 scale-[0.99]"
                : "border-border/80 bg-background/50 hover:bg-muted/30 hover:border-border"
            } ${isUploading ? "opacity-60 pointer-events-none" : ""}`}
          >
            <input {...getInputProps()} />
            <div
              className={`size-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                isDragActive
                  ? "bg-primary/10 text-primary"
                  : "bg-muted/60 group-hover:bg-muted text-muted-foreground"
              }`}
            >
              {isUploading ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : (
                <ImageIcon className="size-5" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {isUploading
                  ? "Uploading..."
                  : isDragActive
                    ? "Drop images here to upload..."
                    : "Drag a file here or click to select one"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                File should not exceed 10mb. Recommended ratio is 1:1.
              </p>
            </div>
          </div>
        )}

        {/* Uploading Files Progress */}
        {uploadingFiles.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
            {uploadingFiles.map((uf) => (
              <div
                key={uf.id}
                className="relative aspect-square rounded-xl overflow-hidden border border-border bg-muted/30 shadow-2xs"
              >
                <img
                  src={uf.preview}
                  alt="Uploading"
                  className="w-full h-full object-cover opacity-50"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-xs">
                  {uf.progress === "uploading" && (
                    <Loader2 className="size-5 text-primary animate-spin" />
                  )}
                  {uf.progress === "done" && (
                    <CheckCircle2 className="size-5 text-green-500" />
                  )}
                  {uf.progress === "error" && (
                    <AlertCircle className="size-5 text-destructive" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Image Gallery Thumbnails */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-muted/30 shadow-2xs"
              >
                <img
                  src={img.url}
                  alt={img.alt || `Product Image ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1.5 right-1.5 size-7 rounded-lg bg-background/80 hover:bg-destructive text-foreground hover:text-destructive-foreground backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                  aria-label="Remove image"
                >
                  <Trash2 className="size-3.5" />
                </button>
                {idx === coverIndex ? (
                  <span className="absolute bottom-1.5 left-1.5 text-[10px] font-semibold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-md">
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => makeCover(idx)}
                    className="absolute bottom-1.5 left-1.5 text-[10px] font-semibold bg-background/80 hover:bg-primary text-foreground hover:text-primary-foreground backdrop-blur-xs px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                  >
                    Set as cover
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Links Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground tracking-tight">
            Links
          </h2>
          <p className="text-xs text-muted-foreground">
            Add product videos or useful links. YouTube, TikTok, Instagram and
            Google Maps links will be embedded.
          </p>
        </div>

        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addLink}
            className="gap-1.5"
          >
            <Plus className="size-3.5" />
            <span>Add link</span>
          </Button>
        </div>

        {/* Links List */}
        {links.length > 0 && (
          <div className="space-y-3 pt-2">
            {links.map((link, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-3 rounded-xl border border-border/80 bg-background/50"
              >
                <div className="flex items-center gap-2 flex-1">
                  <LinkIcon className="size-4 text-muted-foreground shrink-0 ml-1" />
                  <Input
                    placeholder="https://youtube.com/..."
                    value={link.url}
                    onChange={(e) => updateLink(idx, "url", e.target.value)}
                    className="flex-1"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Title (optional)"
                    value={link.title || ""}
                    onChange={(e) => updateLink(idx, "title", e.target.value)}
                    className="w-full sm:w-44"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLink(idx)}
                    className="shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    aria-label="Remove link"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
