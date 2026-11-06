"use client";

import { useState, useCallback } from "react";
import { uploadImage, deleteMedia } from "@/services/media.service";
import { toast } from "sonner";

interface UploadingFile {
  id: string;
  file: File;
  preview: string;
  progress: "uploading" | "done" | "error";
}

/**
 * Hook for uploading images to Cloudflare R2 via presigned URLs.
 * Provides upload state, progress tracking, and cleanup.
 */
export function useImageUpload(storePublicId: string, folder: string = "products") {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);

  const upload = useCallback(
    async (file: File): Promise<string | null> => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const preview = URL.createObjectURL(file);

      // Add to uploading state immediately for instant UI feedback
      setUploadingFiles((prev) => [
        ...prev,
        { id, file, preview, progress: "uploading" },
      ]);

      try {
        const publicUrl = await uploadImage(storePublicId, file, folder);

        // Mark as done
        setUploadingFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress: "done" as const } : f)),
        );

        // Clean up after a short delay for the success animation
        setTimeout(() => {
          setUploadingFiles((prev) => prev.filter((f) => f.id !== id));
          URL.revokeObjectURL(preview);
        }, 500);

        return publicUrl;
      } catch (err) {
        setUploadingFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress: "error" as const } : f)),
        );

        toast.error("Upload failed", {
          description:
            err instanceof Error ? err.message : "Please try again.",
        });

        // Clean up error state after a delay
        setTimeout(() => {
          setUploadingFiles((prev) => prev.filter((f) => f.id !== id));
          URL.revokeObjectURL(preview);
        }, 3000);

        return null;
      }
    },
    [storePublicId, folder],
  );

  const uploadMultiple = useCallback(
    async (files: File[]): Promise<string[]> => {
      const results = await Promise.allSettled(files.map((f) => upload(f)));
      return results
        .filter(
          (r): r is PromiseFulfilledResult<string | null> =>
            r.status === "fulfilled",
        )
        .map((r) => r.value)
        .filter((url): url is string => url !== null);
    },
    [upload],
  );

  const removeUploaded = useCallback(
    async (url: string): Promise<boolean> => {
      try {
        await deleteMedia(storePublicId, url);
        return true;
      } catch {
        toast.error("Failed to delete image");
        return false;
      }
    },
    [storePublicId],
  );

  return {
    upload,
    uploadMultiple,
    removeUploaded,
    uploadingFiles,
    isUploading: uploadingFiles.some((f) => f.progress === "uploading"),
  };
}
