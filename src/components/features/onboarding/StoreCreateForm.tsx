"use client";

import { Camera, Check, Store } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useFormContext } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { createStore as createStoreService } from "@/services/store.service";
import type { CreateStorePayload } from "@/types/store";
import type { ApiError } from "@/lib/https";
import { useOnboardingStore } from "@/store/use-onboarding-store";
import { BRAND_THEMES } from "@/config/brand-themes";
import type { StoreFormValues } from "@/schemas/onboarding.schema";

export function StoreCreateForm() {
  const router = useRouter();
  const { category } = useOnboardingStore();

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

  // create store with mutation
  const { mutate: createStore, isPending } = useMutation<
    Awaited<ReturnType<typeof createStoreService>>,
    ApiError,
    CreateStorePayload
  >({
    mutationFn: (payload) => createStoreService(payload),
    onSuccess: (store) => {
      toast.success("Storefront Created!", {
        description: `Ordexe environment for "${store.name}" has been provisioned.`,
      });
      router.push("/onboarding/subscribe");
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

  // TODO: Implement actual logo upload (file picker + API call)
  const handleLogoUpload = () => {
    toast.success("Logo uploaded!", {
      description: "Your storefront brand mark has been updated successfully.",
    });
  };

  /** Returns error border classes when a field has a validation error. */
  const fieldErrorClass = (field: keyof StoreFormValues) =>
    errors[field] ? "border-destructive focus-visible:ring-destructive" : "";

  // submit form handler
  const onSubmitForm = (data: StoreFormValues) => {
    createStore({
      ...data,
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
          <Label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Store Logo
          </Label>
          <div className="inline-block relative">
            <button
              type="button"
              onClick={handleLogoUpload}
              className="size-20 rounded-full bg-muted border border-border flex items-center justify-center cursor-pointer hover:border-foreground/40 transition-all group shadow-2xs"
            >
              <Store className="size-8 text-muted-foreground group-hover:scale-110 transition-transform" />
            </button>
            <button
              type="button"
              onClick={handleLogoUpload}
              className="absolute bottom-0 right-0 size-7 rounded-full bg-foreground text-background flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
            >
              <Camera className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Store Name */}
        <div className="space-y-2">
          <Label htmlFor="store-name" className="text-sm font-medium">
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
          <Label htmlFor="phone-number" className="text-sm font-medium">
            Phone <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center">
            <span className="h-11 px-3.5 bg-muted border border-r-0 border-input rounded-l-lg flex items-center text-sm font-semibold text-foreground select-none shrink-0">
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
          <Label htmlFor="store-slug" className="text-sm font-medium">
            Store link <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center">
            <span className="h-11 px-3.5 bg-muted border border-r-0 border-input rounded-l-lg flex items-center text-xs sm:text-sm text-muted-foreground select-none shrink-0">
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
          <Label className="text-sm font-medium block">Brand color</Label>
          <div className="flex items-center gap-3 flex-wrap">
            {BRAND_THEMES.map((theme) => {
              const isSelected = brandColor === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setValue("brandColor", theme.id)}
                  aria-label={theme.name}
                  className={`size-9 rounded-full ${theme.bg} flex items-center justify-center cursor-pointer transition-all ${
                    isSelected
                      ? "ring-2 ring-ring ring-offset-2 ring-offset-background scale-105"
                      : "hover:scale-105 opacity-90 hover:opacity-100"
                  }`}
                >
                  {isSelected && (
                    <Check className="size-4 text-background dark:text-foreground drop-shadow-xs font-bold" />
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
            {isPending ? "Creating..." : "Create Storefront"}
          </Button>
        </div>
      </form>
    </div>
  );
}
