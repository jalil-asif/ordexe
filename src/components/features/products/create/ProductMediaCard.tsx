/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useRef } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { Image as ImageIcon, Plus, Trash2, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface ProductMediaCardsProps {
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductMediaCards({
  setValue,
  watch,
}: ProductMediaCardsProps) {
  const images = watch("images") || [];
  const links = watch("links") || [];
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle image selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Convert file to object URL or simulate upload
    const newImages = Array.from(files).map((file) => ({
      url: URL.createObjectURL(file),
      alt: file.name,
    }));

    setValue("images", [...images, ...newImages], { shouldValidate: true });
    toast.success(`${newImages.length} image(s) added!`);
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    setValue("images", updated, { shouldValidate: true });
  };

  // Links Handlers
  const addLink = () => {
    setValue("links", [...links, { url: "", title: "" }], { shouldValidate: true });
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
        <h2 className="text-base font-semibold text-foreground tracking-tight">
          Images
        </h2>

        {/* Dropzone */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          multiple
          className="hidden"
        />
        <div
          onClick={() => fileInputRef.current?.click()}
          className="rounded-2xl border-2 border-dashed border-border/80 bg-background/50 hover:bg-muted/30 p-6 sm:p-8 cursor-pointer transition-colors flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left group"
        >
          <div className="size-10 rounded-xl bg-muted/60 group-hover:bg-muted flex items-center justify-center shrink-0 text-muted-foreground transition-colors">
            <ImageIcon className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Drag a file here or click to select one
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              File should not exceed 10mb. Recommended ratio is 1:1.
            </p>
          </div>
        </div>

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
            Add product videos or useful links. YouTube, TikTok, and Instagram video
            links will be embedded.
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
