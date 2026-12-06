"use client";

import { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@ordexe/ui/components/button";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { STORE_ROLE } from "@/types/team";
import { GeneralSettingsCard } from "./GeneralSettingsCard";
import { RegionalSettingsCard } from "./RegionalSettingsCard";
import { CommunitiesCard } from "./CommunitiesCard";
import { DangerZoneCard } from "./DangerZoneCard";
import { useStore, useUpdateStore } from "@/hooks/use-stores";
import { toast } from "sonner";
import { toastMutationError } from "@/lib/mutation-errors";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import {
  settingsSchema,
  SettingsFormValues,
  Currency,
} from "@/schemas/settings.schema";

/** The store's details, region and delete zone: for the owner and admins; the API refuses anyone else's save. */
export function SettingsManager({ storePublicId }: { storePublicId: string }) {
  return (
    <RoleGuard storePublicId={storePublicId} requiredRoles={[STORE_ROLE.ADMIN]}>
      <SettingsContent storePublicId={storePublicId} />
    </RoleGuard>
  );
}

function SettingsContent({ storePublicId }: { storePublicId: string }) {
  const { store, isLoading, error } = useStore(storePublicId);
  const updateStore = useUpdateStore();
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      slug: "",
      category: "",
      currency: "BDT",
      city: "",
      countryCode: "",
      meta: {
        communities: {
          whatsapp: "",
          telegram: "",
          instagram: "",
          facebook: "",
        },
        disableCheckout: false,
        disableStore: false,
      },
    },
  });

  useEffect(() => {
    if (store) {
      form.reset({
        name: store.name || "",
        email: store.email || "",
        phone: store.phone || "",
        slug: store.slug || "",
        category: store.category || "",
        currency: (store.meta?.currency as Currency) || "BDT",
        city: store.meta?.city || "",
        countryCode: "",
        meta: {
          communities: {
            whatsapp: store.meta?.communities?.whatsapp || "",
            telegram: store.meta?.communities?.telegram || "",
            instagram: store.meta?.communities?.instagram || "",
            facebook: store.meta?.communities?.facebook || "",
          },
          disableCheckout: store.meta?.disableCheckout || false,
          disableStore: store.meta?.disableStore || false,
        },
      });
    }
  }, [store, form]);

  const onSubmit = (data: SettingsFormValues) => {
    const { currency, ...rest } = data;
    const payload: Omit<SettingsFormValues, "email" | "phone" | "currency"> & {
      email?: string | null;
      phone?: string | null;
      meta?: SettingsFormValues["meta"] & { currency?: string };
    } = { ...rest };

    if (payload.meta) {
      payload.meta.currency = currency;
    }
    if (payload.email === "") payload.email = null;
    if (payload.phone === "") payload.phone = null;
    if (payload.category === "") delete payload.category;
    // The city goes only when a new one was picked: the API needs its country.
    if (!payload.countryCode) {
      delete payload.city;
      delete payload.countryCode;
    }

    updateStore.mutate(
      {
        storePublicId,
        payload,
      },
      {
        onSuccess: () => {
          toast.success("Settings updated successfully");
        },
        // The API's own reason, e.g. a currency it does not take.
        onError: toastMutationError,
      },
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-75 w-full rounded-2xl" />
        <Skeleton className="h-75 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !store) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load store settings. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="max-w-2xl mx-auto space-y-6 pb-20"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              General Settings
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your basic store information and preferences
            </p>
          </div>
          <Button
            type="submit"
            disabled={updateStore.isPending || !form.formState.isDirty}
          >
            {updateStore.isPending ? "Saving..." : "Save changes"}
          </Button>
        </div>

        <div className="grid gap-6">
          <GeneralSettingsCard />
          <RegionalSettingsCard />
          <CommunitiesCard />
          <DangerZoneCard store={store} />
        </div>
      </form>
    </FormProvider>
  );
}
