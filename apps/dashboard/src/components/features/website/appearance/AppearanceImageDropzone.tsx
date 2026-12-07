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
import { useImageUpload } from "@/hooks/use-media";
import { useCan } from "@/hooks/use-permissions";
import { uploadLimitLabel, type UploadFolder } from "@/lib/upload-limits";
import { useDesignStorePublicId } from "../store-design-context";

interface AppearanceImageDropzoneProps {
  label: string;
  description?: string;
  value: string | undefined;
  onChange: (url: string) => void;
  aspect?: "square" | "banner";
  /** Where it is stored; each folder takes files up to its own size. */
  folder?: UploadFolder;
  className?: string;
}

export function AppearanceImageDropzone({
  label,
  description,
  value,
  onChange,
  aspect = "square",
  folder = "appearance",
  className,
}: AppearanceImageDropzoneProps) {
  const storePublicId = useDesignStorePublicId();
  // Someone who only looks sees the image, with no way to drop, replace or remove one.
  const canEdit = useCan();
  const { upload, uploadingFiles, isUploading } =
    useImageUpload(storePublicId, folder);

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
    },
    multiple: false,
    disabled: isUploading || !canEdit,
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const activeUploadingFile = uploadingFiles[0];

  return (
    <div className={`${className ?? ""} space-y-2.5`}>
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold text-foreground">{label}</Label>
        {value && canEdit && (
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
          className={`group relative overflow-hidden border border-border bg-muted/30 shadow-2xs ${canEdit ? "cursor-pointer" : ""} ${
            aspect === "banner"
              ? "w-full h-36 sm:h-44 rounded-xl"
              : "h-36 w-36 sm:h-40 sm:w-40 rounded-full"
          }`}
        >
          <input {...getInputProps()} />
          <img src={value} alt={label} className="w-full h-full object-cover" />
          {canEdit && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-1.5 shadow-md hover:bg-primary/90 transition-colors">
                <Upload className="size-3.5" />
                <span>Upload image</span>
              </span>
            </div>
          )}
        </div>
      ) : !canEdit ? (
        <div
          className={`flex items-center justify-center border border-dashed border-border bg-muted/20 text-xs text-muted-foreground ${
            aspect === "banner" ? "h-36 sm:h-40 rounded-xl" : "h-36 w-36 rounded-full"
          }`}
        >
          No image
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
            <p className="text-[11px] text-muted-foreground mt-0.5 max-w-60 mx-auto">
              {description} Max {uploadLimitLabel(folder)}.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
