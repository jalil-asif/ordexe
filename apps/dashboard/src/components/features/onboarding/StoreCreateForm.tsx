"use client";

import { Check, X, Loader2, Upload } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Button } from "@ordexe/ui/components/button";
import { toast } from "sonner";
import { Controller, useFormContext } from "react-hook-form";
import { PhoneInput } from "@ordexe/ui/components/phone-input";
import { useRouter } from "next/navigation";
import { useCreateStore, useStoreCreation } from "@/hooks/use-stores";
import { useUpdateAppearance } from "@/hooks/use-website-design";
import { useOnboardingStore } from "@/store/use-onboarding-store";
import { usePlanLimitHandler } from "@/hooks/use-plan-limit-handler";
import { BRAND_COLORS, DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";
import type { StoreFormValues } from "@/schemas/onboarding.schema";
import { useDropzone } from "react-dropzone";
import { useCallback, useState, useEffect } from "react";
import { useImageUpload } from "@/hooks/use-media";
import { MAX_UPLOAD_BYTES, uploadLimitLabel } from "@/lib/upload-limits";
import type { Store as StoreType } from "@ordexe/shared/types/store";
import type { ApiError } from "@ordexe/shared/lib/https";
import Image from "next/image";
import { storeAddressParts } from "@ordexe/shared/lib/storefront-host";

export function StoreCreateForm() {
  const address = storeAddressParts();
  const router = useRouter();
  const { category, logoPreview, setLogoPreview, reset } =
    useOnboardingStore();
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [createdStore, setCreatedStore] = useState<StoreType | null>(null);
  // The logo is saved with the store's appearance, once the store exists.
  const { mutateAsync: updateAppearance } = useUpdateAppearance(
    createdStore?.publicId ?? "",
  );

  // useImageUpload uses the storePublicId from createdStore if available
  const { upload, isUploading, uploadingFiles } = useImageUpload(
    createdStore?.publicId ?? "",
    "logo",
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<StoreFormValues>();

  const brandColor = watch("brandColor");

  // The store whose plan says no to another one: the first this user owns.
  const { storePublicId: ownedStorePublicId } = useStoreCreation();
  const handlePlanLimit = usePlanLimitHandler(ownedStorePublicId);
  const { mutate: createStore, isPending: isCreatingStore } = useCreateStore({
    onSuccess: (data: StoreType) => {
      setCreatedStore(data);
    },
    onError: (error: ApiError) => {
      if (handlePlanLimit(error)) return;
      toast.error("Failed to create store", {
        description: error.message || "Please try again later.",
      });
    },
  });

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      // The upload only starts once the store exists: refuse a file too big for it now.
      if (file && file.size > MAX_UPLOAD_BYTES.logo) {
        toast.error(`Upload an image under ${uploadLimitLabel("logo")}`);
        return;
      }
      if (file) {
        setLogoFile(file);
        const url = URL.createObjectURL(file);
        setLogoPreview(url);
      }
    },
    [setLogoPreview],
  );

  const removeLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLogoFile(null);
    setLogoPreview(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled: isUploading,
  });

  // Onboarding ends here: clear its state and open the new store.
  const finish = useCallback(
    (storePublicId: string) => {
      reset();
      router.push(`/admin/stores/${storePublicId}`);
    },
    [reset, router],
  );

  useEffect(() => {
    // If the store was created and we have a logo, upload it now using the newly available storePublicId
    if (createdStore && logoFile) {
      upload(logoFile).then(async (url: string | null) => {
        if (url) await updateAppearance({ storeLogo: url });
        toast.success("Storefront created!", {
          description: `Ordexe environment for "${createdStore.name}" has been provisioned.`,
        });
        finish(createdStore.publicId);
      });
    } else if (createdStore && !logoFile) {
      toast.success("Storefront created!", {
        description: `Ordexe environment for "${createdStore.name}" has been provisioned.`,
      });
      finish(createdStore.publicId);
    }
  }, [createdStore, logoFile, upload, updateAppearance, finish]);

  const activeUploadingFile = uploadingFiles[0];
  const isPending = isCreatingStore || isUploading;

  /** Returns error border classes when a field has a validation error. */
  const fieldErrorClass = (field: keyof StoreFormValues) =>
    errors[field] ? "border-destructive focus-visible:ring-destructive" : "";

  // submit form handler
  const onSubmitForm = (data: StoreFormValues) => {
    createStore({
      ...data,
      brandColor: data.brandColor || DEFAULT_BRAND_COLOR,
      category,
    });
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-8 p-6 sm:p-10">
      <div className="space-y-1">
        <h1 className="text-2xl font-heading font-medium">
          Create a new store
        </h1>
        <p className="text-sm text-muted-foreground">
          Set up your brand identity and launch your Meta storefront
          in seconds.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
        {/* Logo Upload Avatar */}
        <div>
          <Label className="mb-3">
            Store Logo
            <span className="font-normal text-muted-foreground"> (up to {uploadLimitLabel("logo")})</span>
          </Label>
          <div className="inline-block relative">
            <div
              {...getRootProps()}
              className={`size-20 rounded-full bg-muted border ${
                isDragActive ? "border-primary bg-primary/5" : "border-border"
              } flex items-center justify-center cursor-pointer hover:border-foreground/20 transition-all group shadow-2xs overflow-hidden relative`}
            >
              <input {...getInputProps()} />
              {activeUploadingFile ? (
                <>
                  <Image
                    src={activeUploadingFile.preview}
                    alt="Uploading preview"
                    className="w-full h-full object-cover opacity-50"
                    height={80}
                    width={80}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-xs">
                    <Loader2 className="size-4 text-primary animate-spin" />
                  </div>
                </>
              ) : logoPreview ? (
                <Image
                  src={logoPreview}
                  alt="Logo preview"
                  className="w-full h-full object-cover"
                  height={80}
                  width={80}
                />
              ) : (
                <Upload />
              )}
            </div>

            {logoPreview && !isUploading && (
              <button
                type="button"
                onClick={removeLogo}
                className="absolute bottom-0 right-0 size-7 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer text-white"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Store Name */}
        <div className="space-y-2">
          <Label htmlFor="store-name">
            Store name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="store-name"
            placeholder="e.g. Blue Sky Shop"
            {...register("name")}
            className={`h-10 text-base sm:text-sm ${fieldErrorClass("name")}`}
          />
          {errors.name && (
            <p className="text-xs text-destructive font-medium mt-1">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-2">
          <Label htmlFor="phone-number">
            Phone <span className="text-destructive">*</span>
          </Label>
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <PhoneInput
                id="phone-number"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={Boolean(errors.phone)}
              />
            )}
          />
          {errors.phone && (
            <p className="text-xs text-destructive font-medium mt-1">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Store Slug / URL */}
        <div className="space-y-2">
          <Label htmlFor="store-slug">
            Store link <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center">
            {address.prefix && (
              <span className="h-10 px-4 bg-muted border border-r-0 border-input rounded-l-full flex items-center text-xs sm:text-sm text-muted-foreground select-none shrink-0">
                {address.prefix}
              </span>
            )}
            <Input
              id="store-slug"
              placeholder="your-store"
              {...register("slug")}
              className={`h-10 lowercase ${address.prefix ? "rounded-l-none" : ""} ${address.suffix ? "rounded-r-none" : ""} ${fieldErrorClass("slug")}`}
            />
            {address.suffix && (
              <span className="h-10 px-4 bg-muted border border-l-0 border-input rounded-r-full flex items-center text-xs sm:text-sm text-muted-foreground select-none shrink-0">
                {address.suffix}
              </span>
            )}
          </div>
          {errors.slug && (
            <p className="text-xs text-destructive font-medium mt-1">
              {errors.slug.message}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <Label>Brand color</Label>
          <div className="flex items-center gap-3 flex-wrap">
            {BRAND_COLORS.map((theme) => {
              const isSelected = brandColor === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => setValue("brandColor", theme.value)}
                  aria-label={theme.name}
                  className={`size-9 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                    isSelected
                      ? "ring-2 ring-ring ring-offset-2 ring-offset-background scale-105"
                      : "hover:scale-105 opacity-90 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: theme.value }}
                >
                  {isSelected && (
                    <Check className="size-4 text-white drop-shadow-xs font-bold" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-4">
          <Button
            type="submit"
            size="lg"
            variant="default"
            disabled={isPending}
            className="w-full"
          >
            {isPending && <Loader2 className="mr-2 animate-spin" />}
            {isUploading
              ? "Uploading logo..."
              : isCreatingStore
                ? "Creating..."
                : "Create storefront"}
          </Button>
        </div>
      </form>
    </div>
  );
}
