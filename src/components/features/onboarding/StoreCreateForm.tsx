import { Camera, Check, Store, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useFormContext } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useCreateStore, useUpdateStore } from "@/hooks/use-stores";
import { useOnboardingStore } from "@/store/use-onboarding-store";
import { BRAND_COLORS, DEFAULT_BRAND_COLOR } from "@/lib/constants";
import type { StoreFormValues } from "@/schemas/onboarding.schema";
import { useDropzone } from "react-dropzone";
import { useCallback, useState, useEffect } from "react";
import { useImageUpload } from "@/hooks/use-media";
import type { Store as StoreType } from "@/types/store";
import Image from "next/image";

export function StoreCreateForm() {
  const router = useRouter();
  const { category } = useOnboardingStore();
  const { mutateAsync: updateStore } = useUpdateStore();

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [createdStore, setCreatedStore] = useState<StoreType | null>(null);

  // useImageUpload uses the storeId from createdStore if available
  const { upload, isUploading, uploadingFiles } = useImageUpload(
    createdStore?.id || "",
    "appearance",
  );

  // hook form
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    setError,
  } = useFormContext<StoreFormValues>();

  const brandColor = watch("brandColor");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles?.length) {
      const file = acceptedFiles[0];
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    multiple: false,
    disabled: isUploading,
  });

  const removeLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLogoFile(null);
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoPreview(null);
  };

  // create store mutation
  const { mutate: createStore, isPending: isCreatingStore } = useCreateStore({
    onSuccess: (store) => {
      // If we have a logo, save store to state so useEffect can trigger the upload hook
      if (logoFile) {
        setCreatedStore(store);
      } else {
        toast.success("Storefront Created!", {
          description: `Ordexe environment for "${store.name}" has been provisioned.`,
        });
        router.push("/onboarding/subscribe");
      }
    },
    onError: (error) => {
      if (error.details?.length) {
        error.details.forEach(({ field, message }) => {
          setError(field as keyof StoreFormValues, { message });
        });
      } else {
        toast.error("Something went wrong", {
          description: error.message,
        });
      }
    },
  });

  useEffect(() => {
    // If the store was created and we have a logo, upload it now using the newly available storeId
    if (createdStore && logoFile) {
      upload(logoFile).then(async (url) => {
        if (url) {
          await updateStore({
            storeId: createdStore.id,
            payload: { storeLogo: url },
          });
        }
        toast.success("Storefront Created!", {
          description: `Ordexe environment for "${createdStore.name}" has been provisioned.`,
        });
        router.push("/onboarding/subscribe");
      });
    }
  }, [createdStore, logoFile, upload, updateStore, router]);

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
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
          Create a new store
        </h1>
        <p className="text-sm text-muted-foreground">
          Set up your brand identity and launch your Bangladeshi Meta storefront
          in seconds.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
        {/* Logo Upload Avatar */}
        <div>
          <Label className="mb-3">Store Logo</Label>
          <div className="inline-block relative">
            <div
              {...getRootProps()}
              className={`size-20 rounded-full bg-muted border ${
                isDragActive ? "border-primary bg-primary/5" : "border-border"
              } flex items-center justify-center cursor-pointer hover:border-foreground/40 transition-all group shadow-2xs overflow-hidden relative`}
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
                <Store className="size-8 text-muted-foreground group-hover:scale-110 transition-transform" />
              )}
            </div>

            {logoPreview && !isUploading ? (
              <button
                type="button"
                onClick={removeLogo}
                className="absolute bottom-0 right-0 size-7 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer text-white"
              >
                <X className="size-3.5" />
              </button>
            ) : !isUploading ? (
              <button
                type="button"
                className="absolute bottom-0 right-0 size-7 rounded-full bg-foreground text-background flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer pointer-events-none"
              >
                <Camera className="size-3.5" />
              </button>
            ) : null}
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
            className={`h-11 px-3.5 text-base sm:text-sm ${fieldErrorClass("name")}`}
          />
          {errors.name && (
            <p className="text-xs text-destructive font-medium mt-1">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Phone Number with Bangladeshi +880 Prefix */}
        <div className="space-y-2">
          <Label htmlFor="phone-number">
            Phone <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center">
            <span className="h-11 px-3.5 bg-muted border border-r-0 border-input rounded-l-full flex items-center text-sm font-semibold text-foreground select-none shrink-0">
              +880
            </span>
            <Input
              id="phone-number"
              {...register("phone")}
              className={`h-11 rounded-l-none px-3.5 text-base sm:text-sm font-mono ${fieldErrorClass("phone")}`}
            />
          </div>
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
            <span className="h-11 px-3.5 bg-muted border border-r-0 border-input rounded-l-full flex items-center text-xs sm:text-sm text-muted-foreground select-none shrink-0">
              ordexe.app/
            </span>
            <Input
              id="store-slug"
              placeholder="Your unique store link"
              {...register("slug")}
              className={`h-11 rounded-l-none px-3.5 text-base sm:text-sm font-mono lowercase ${fieldErrorClass("slug")}`}
            />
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
            className="w-full h-12 px-8"
          >
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            {isUploading
              ? "Uploading logo..."
              : isCreatingStore
                ? "Creating..."
                : "Create Storefront"}
          </Button>
        </div>
      </form>
    </div>
  );
}
