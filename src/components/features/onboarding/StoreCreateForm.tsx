"use client";

import { useEffect } from "react";
import { Camera, Check, Store } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useOnboardingStore, BRAND_THEMES } from "@/store/use-onboarding-store";
import {
  storeFormSchema,
  type StoreFormValues,
} from "@/schemas/onboarding.schema";

export { BRAND_THEMES, type BrandTheme } from "@/store/use-onboarding-store";

export function StoreCreateForm() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    name,
    phone,
    slug,
    brandColor,
    category,
    isLoading,
    isInitialized,
    setName,
    setPhone,
    setSlug,
    setBrandColor,
    setIsLoading,
    initFromAuth,
  } = useOnboardingStore();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeFormSchema),
    defaultValues: {
      name,
      phone,
      slug,
    },
  });

  // Initialize store from auth when user arrives
  useEffect(() => {
    if (user && !isInitialized) {
      initFromAuth(user);
    }
  }, [user, isInitialized, initFromAuth]);

  // Sync form values whenever store is initialized with default values
  useEffect(() => {
    if (isInitialized) {
      reset({
        name: useOnboardingStore.getState().name,
        phone: useOnboardingStore.getState().phone,
        slug: useOnboardingStore.getState().slug,
      });
    }
  }, [isInitialized, reset]);

  // Watch form inputs and update store for live mobile preview
  useEffect(() => {
    const subscription = watch((value, { name: fieldName }) => {
      if (fieldName === "name" && typeof value.name === "string") {
        setName(value.name);
      }
      if (fieldName === "phone" && typeof value.phone === "string") {
        setPhone(value.phone);
      }
      if (fieldName === "slug" && typeof value.slug === "string") {
        setSlug(value.slug);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, setName, setPhone, setSlug]);

  const handleLogoUpload = () => {
    toast.success("Logo uploaded!", {
      description: "Your storefront brand mark has been updated successfully.",
    });
  };

  const onSubmitForm = (data: StoreFormValues) => {
    setIsLoading(true);
    toast.success("Storefront Created!", {
      description: `Ordexe environment for "${data.name}" has been provisioned.`,
    });
    setTimeout(() => {
      setIsLoading(false);
      router.push("/onboarding/subscribe");
    }, 1000);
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
            className={`h-11 px-3.5 text-base sm:text-sm ${
              errors.name
                ? "border-destructive focus-visible:ring-destructive"
                : ""
            }`}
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
              className={`h-11 rounded-l-none px-3.5 text-base sm:text-sm font-mono ${
                errors.phone
                  ? "border-destructive focus-visible:ring-destructive"
                  : ""
              }`}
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
              className={`h-11 rounded-l-none px-3.5 text-base sm:text-sm font-mono lowercase ${
                errors.slug
                  ? "border-destructive focus-visible:ring-destructive"
                  : ""
              }`}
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
                  onClick={() => setBrandColor(theme.id)}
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
            disabled={isLoading}
            className="w-full h-12 px-8"
          >
            {isLoading ? "Creating..." : "Create Storefront"}
          </Button>
        </div>
      </form>
    </div>
  );
}
