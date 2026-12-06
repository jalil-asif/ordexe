"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, SaveIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { useAppearance, useUpdateAppearance } from "@/hooks/use-website-design";
import { STORE_ROLE } from "@/types/team";
import type { StoreAppearance } from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../store-design-context";
import { ProfileCard } from "./ProfileCard";
import { BrandCard } from "./BrandCard";
import { DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";
import { AdvancedOptionsCard } from "./AdvancedOptionsCard";

/** The owner's and admins' alone: nobody else may even read the appearance. */
export function AppearanceManager() {
  const storePublicId = useDesignStorePublicId();
  return (
    <RoleGuard storePublicId={storePublicId} requiredRoles={[STORE_ROLE.ADMIN]}>
      <AppearanceContent storePublicId={storePublicId} />
    </RoleGuard>
  );
}

function AppearanceContent({ storePublicId }: { storePublicId: string }) {
  const { appearance, isLoading } = useAppearance(storePublicId);

  const form = useForm<StoreAppearance>();
  const { handleSubmit, reset } = form;

  useEffect(() => {
    if (appearance) {
      reset(appearance);
    }
  }, [appearance, reset]);

  const updateMutation = useUpdateAppearance(storePublicId, {
    onSuccess: () => toast.success("Appearance settings updated successfully!"),
    onError: (err) => toast.error(err.message || "Failed to update appearance"),
  });

  const onSubmit = (data: StoreAppearance) => {
    const cleanPayload: Partial<StoreAppearance> = {
      name: data.name?.trim(),
      storeLogo: data.storeLogo,
      description: data.description?.trim(),
      brandColor: data.brandColor || DEFAULT_BRAND_COLOR,
      backgroundColor: data.backgroundColor || "#FFFFFF",
      bannerImage: data.bannerImage,
      bannerText: data.bannerText?.trim(),
      bannerLink: data.bannerLink?.trim(),
      showCategories: data.showCategories ?? true,
    };
    updateMutation.mutate(cleanPayload);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <ProfileCard />
        <BrandCard />
        <AdvancedOptionsCard />

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            size="lg"
            disabled={updateMutation.isPending}
            className="cursor-pointer font-semibold shadow-sm"
          >
            {updateMutation.isPending ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <SaveIcon className="mr-2 size-4" />
            )}
            Save Appearance Settings
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
