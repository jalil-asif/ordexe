/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { useImageUpload } from "@/hooks/use-media";

interface CategoryImageDropzoneProps {
  storeId: string;
  label?: string;
  description?: string;
  value: string | undefined;
  onChange: (url: string) => void;
  className?: string;
}

export function CategoryImageDropzone({
  storeId,
  label = "Category Image",
  description = "Upload an image or icon to represent this category on your storefront",
  value,
  onChange,
  className,
}: CategoryImageDropzoneProps) {
  const { upload, removeUploaded, uploadingFiles, isUploading } =
    useImageUpload(storeId, "categories");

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

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      accept: {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
        "image/gif": [".gif"],
        "image/svg+xml": [".svg"],
      },
      maxFiles: 1,
      maxSize: 5 * 1024 * 1024, // 5MB
      disabled: isUploading,
    });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value) {
      removeUploaded(value);
    }
    onChange("");
  };

  const activeUploadingFile = uploadingFiles[0];

  return (
    <div className={`space-y-2 ${className || ""}`}>
      {label && (
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold text-foreground uppercase tracking-wider">
            {label}
          </Label>
          {value && (
            <button
              type="button"
              onClick={handleRemove}
              className="text-xs text-destructive hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="size-3" />
              <span>Remove</span>
            </button>
          )}
        </div>
      )}
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}

      {/* State 1: Actively Uploading */}
      {activeUploadingFile ? (
        <div className="relative rounded-xl border border-border bg-muted/20 overflow-hidden flex flex-col items-center justify-center p-6 text-center gap-3">
          <div className="size-24 rounded-lg overflow-hidden border border-border bg-background shadow-xs relative">
            <img
              src={activeUploadingFile.preview}
              alt="Uploading preview"
              className="size-full object-cover"
            />
            <div className="absolute inset-0 bg-background/60 backdrop-blur-2xs flex items-center justify-center">
              {activeUploadingFile.progress === "uploading" && (
                <Loader2 className="size-6 text-primary animate-spin" />
              )}
              {activeUploadingFile.progress === "done" && (
                <CheckCircle2 className="size-6 text-emerald-600" />
              )}
              {activeUploadingFile.progress === "error" && (
                <AlertCircle className="size-6 text-destructive" />
              )}
            </div>
          </div>
          <p className="text-xs font-medium text-foreground">
            {activeUploadingFile.progress === "uploading" &&
              "Uploading to cloud storage..."}
            {activeUploadingFile.progress === "done" && "Upload complete!"}
            {activeUploadingFile.progress === "error" &&
              "Failed to upload image"}
          </p>
        </div>
      ) : value ? (
        /* State 2: Has Existing / Uploaded Value */
        <div className="relative rounded-xl border border-border bg-muted/20 overflow-hidden flex flex-col items-center justify-center p-6 text-center group">
          <div className="size-36 rounded-lg overflow-hidden border border-border bg-background shadow-xs relative">
            <img
              src={value}
              alt="Uploaded category asset"
              className="size-full object-cover"
            />
            <div className="absolute inset-0 bg-background/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <div
                {...getRootProps()}
                className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium cursor-pointer flex items-center gap-1.5 shadow-sm hover:bg-primary/90 transition-colors"
              >
                <input {...getInputProps()} />
                <Upload className="size-3.5" />
                <span>Change</span>
              </div>
            </div>
          </div>
          <p className="text-[11px] font-mono text-muted-foreground mt-2.5 truncate max-w-60">
            {value.split("/").pop() || "image.png"}
          </p>
        </div>
      ) : (
        /* State 3: Empty Dropzone */
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-35 ${
            isDragActive && !isDragReject
              ? "border-primary bg-primary/5 scale-[0.99]"
              : isDragReject
                ? "border-destructive bg-destructive/5"
                : "border-border/80 hover:border-border hover:bg-muted/30"
          } ${isUploading ? "opacity-60 pointer-events-none" : ""}`}
        >
          <input {...getInputProps()} />
          <div className="size-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-2.5 shadow-2xs">
            {isUploading ? (
              <Loader2 className="size-5 animate-spin text-primary" />
            ) : (
              <ImageIcon className="size-5 stroke-[1.8]" />
            )}
          </div>
          <div className="text-xs font-medium text-foreground">
            {isUploading
              ? "Uploading..."
              : isDragActive
                ? "Drop image here to upload..."
                : "Click or drag & drop to upload an image"}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1 max-w-xs">
            Supports PNG, JPG, WEBP, GIF, SVG up to 5MB.
          </p>
        </div>
      )}
    </div>
  );
}
