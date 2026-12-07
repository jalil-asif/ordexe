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
import { Label } from "@ordexe/ui/components/label";
import { Button } from "@ordexe/ui/components/button";
import { useImageUpload } from "@/hooks/use-media";
import { useCan } from "@/hooks/use-permissions";
import { uploadLimitLabel, type UploadFolder } from "@/lib/upload-limits";

interface ImageDropzoneProps {
  storePublicId: string;
  /** The storage folder uploads go to, e.g. "categories". */
  folder: UploadFolder;
  label?: string;
  /** What the image is, shown under its file name. */
  caption: string;
  value: string | null | undefined;
  /** "" when the image is removed. */
  onChange: (url: string) => void;
  /** Only try the image on this page: nothing is uploaded, and `onChange` gets a link that lives until the page closes. */
  previewOnly?: boolean;
  className?: string;
}

/** One image: upload, replace or remove it. */
export function ImageDropzone({
  storePublicId,
  folder,
  label = "Image",
  caption,
  value,
  onChange,
  previewOnly,
  className,
}: ImageDropzoneProps) {
  const { upload, uploadingFiles, isUploading } = useImageUpload(
    storePublicId,
    folder,
  );
  // A view-only form takes no drops: a disabled fieldset cannot lock a drop zone.
  const canEdit = useCan();

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!acceptedFiles || acceptedFiles.length === 0) return;
      const file = acceptedFiles[0];
      if (previewOnly) return onChange(URL.createObjectURL(file));
      const publicUrl = await upload(file);
      if (publicUrl) {
        onChange(publicUrl);
      }
    },
    [upload, onChange, previewOnly],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      accept:
        folder === "favicon"
          ? { "image/png": [".png"], "image/x-icon": [".ico"], "image/vnd.microsoft.icon": [".ico"] }
          : {
              "image/jpeg": [".jpg", ".jpeg"],
              "image/png": [".png"],
              "image/webp": [".webp"],
              "image/gif": [".gif"],
            },
      maxFiles: 1,
      disabled: isUploading || !canEdit,
    });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const activeUploadingFile = uploadingFiles[0];

  return (
    <div className={`space-y-2 ${className || ""}`}>
      {label && (
        <Label className="text-sm font-medium text-foreground block">
          {label}
        </Label>
      )}

      {/* State 1: Actively Uploading */}
      {activeUploadingFile ? (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/20">
          <div className="size-14 rounded-lg overflow-hidden border border-border bg-background shrink-0 relative">
            <img
              src={activeUploadingFile.preview}
              alt="Uploading preview"
              className="size-full object-cover opacity-60"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-background/50">
              {activeUploadingFile.progress === "uploading" && (
                <Loader2 className="size-5 text-primary animate-spin" />
              )}
              {activeUploadingFile.progress === "done" && (
                <CheckCircle2 className="size-5 text-emerald-600" />
              )}
              {activeUploadingFile.progress === "error" && (
                <AlertCircle className="size-5 text-destructive" />
              )}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-foreground truncate">
              {activeUploadingFile.progress === "uploading" &&
                "Uploading image..."}
              {activeUploadingFile.progress === "done" && "Upload complete!"}
              {activeUploadingFile.progress === "error" &&
                "Failed to upload image"}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Please wait...
            </p>
          </div>
        </div>
      ) : value ? (
        /* State 2: Has Existing / Uploaded Value */
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-muted/20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-14 rounded-lg overflow-hidden border border-border bg-background shrink-0">
              <img
                src={value}
                alt={caption}
                className="size-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-foreground truncate">
                {previewOnly ? "Preview only" : value.split("/").pop() || "Uploaded image"}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {caption}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div {...getRootProps()} className="cursor-pointer">
              <input {...getInputProps()} />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs cursor-pointer gap-1.5"
              >
                <Upload className="size-3.5" />
                <span>Change</span>
              </Button>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer gap-1.5"
            >
              <Trash2 className="size-3.5" />
              <span>Remove</span>
            </Button>
          </div>
        </div>
      ) : (
        /* State 3: Empty Dropzone */
        <div
          {...getRootProps()}
          className={`rounded-xl border-2 border-dashed p-5 cursor-pointer transition-all duration-200 flex flex-col sm:flex-row items-center justify-center gap-3.5 text-center sm:text-left group ${
            isDragActive && !isDragReject
              ? "border-primary bg-primary/5 scale-[0.99]"
              : isDragReject
                ? "border-destructive bg-destructive/5"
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
            <p className="text-sm font-medium text-foreground">
              {isUploading
                ? "Uploading..."
                : isDragActive
                  ? "Drop image here to upload..."
                  : "Drag an image here or click to select"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {folder === "favicon" ? "Supports PNG and ICO" : "Supports PNG, JPG, WEBP, GIF"} up to {uploadLimitLabel(folder)}.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
