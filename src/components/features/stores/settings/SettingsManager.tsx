"use client";

import { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { GeneralSettingsCard } from "./GeneralSettingsCard";
import { RegionalSettingsCard } from "./RegionalSettingsCard";
import { CommunitiesCard } from "./CommunitiesCard";
import { DangerZoneCard } from "./DangerZoneCard";
import { useStore, useUpdateStore } from "@/hooks/use-stores";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  settingsSchema,
  SettingsFormValues,
  Currency,
  Language,
} from "@/schemas/settings.schema";

export function SettingsManager({ storeId }: { storeId: string }) {
  const { store, isLoading, error } = useStore(storeId);
  const updateStore = useUpdateStore();
  console.log(store);
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      slug: "",
      category: "",
      currency: "BDT",
      settings: {
        country: null,
        city: null,
        timezone: null,
        language: "en",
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
        currency: (store.settings?.currency as Currency) || "BDT",
        settings: {
          country: store.settings?.country || null,
          city: store.settings?.city || null,
          timezone: store.settings?.timezone || null,
          language: (store.settings?.language as Language) || "en",
          communities: {
            whatsapp: store.settings?.communities?.whatsapp || "",
            telegram: store.settings?.communities?.telegram || "",
            instagram: store.settings?.communities?.instagram || "",
            facebook: store.settings?.communities?.facebook || "",
          },
          disableCheckout: store.settings?.disableCheckout || false,
          disableStore: store.settings?.disableStore || false,
        },
      });
    }
  }, [store, form]);

  const onSubmit = (data: SettingsFormValues) => {
    const { currency, ...rest } = data;
    const payload: Omit<SettingsFormValues, "email" | "phone" | "currency"> & {
      email?: string | null;
      phone?: string | null;
      settings?: SettingsFormValues["settings"] & { currency?: string };
    } = { ...rest };

    if (payload.settings) {
      payload.settings.currency = currency;
    }
    if (payload.email === "") payload.email = null;
    if (payload.phone === "") payload.phone = null;
    if (payload.category === "") delete payload.category;

    updateStore.mutate(
      {
        storeId,
        payload,
      },
      {
        onSuccess: () => {
          toast.success("Settings updated successfully");
        },
        onError: (err) => {
          toast.error("Failed to update settings");
          console.error(err);
        },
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
