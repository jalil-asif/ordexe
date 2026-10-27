"use client";

import { useEffect, useRef } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@ordexe/ui/components/card";
import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingFooter } from "./OnboardingFooter";
import { StoreCreateForm } from "./StoreCreateForm";
import { StoreMobilePreview } from "./StoreMobilePreview";
import { useAuth } from "@/hooks/use-auth";
import {
  storeFormSchema,
  type StoreFormValues,
} from "@/schemas/onboarding.schema";
import { DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";
import { useOnboardingStore } from "@/store/use-onboarding-store";
import { type LocationResult } from "@/services/location.service";

/** Derive initial form values from the authenticated user and store location. */
function deriveDefaults(
  user: { name?: string; email?: string } | null,
  location: LocationResult | null
): StoreFormValues {
  const name = user?.name || "";
  const slug = user?.email
    ? user.email
        .split("@")[0]
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "")
        .slice(0, 30)
    : name
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "")
        .slice(0, 30);

  return { 
    name, 
    phone: "", 
    slug, 
    brandColor: DEFAULT_BRAND_COLOR,
    city: location?.city || "",
    countryCode: location?.countryCode || "",
  };
}

export function StoreWizard() {
  const { user } = useAuth();
  const { location } = useOnboardingStore();
  const isInitialized = useRef(false);

  const methods = useForm<StoreFormValues>({
    resolver: zodResolver(storeFormSchema),
    defaultValues: deriveDefaults(null, location),
  });

  // Populate form defaults from auth user (runs once when user loads)
  useEffect(() => {
    if (user && !isInitialized.current) {
      isInitialized.current = true;
      methods.reset(deriveDefaults(user, location));
    }
  }, [user, methods, location]);

  return (
    <div className="min-h-screen bg-subtle flex flex-col font-sans relative overflow-hidden">
      <OnboardingNavbar step={2} totalSteps={3} stepTitle="Create storefront" />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-10 z-10">
        <FormProvider {...methods}>
          <Card className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden p-0 rounded-2xl">
            <div className="lg:col-span-6 flex flex-col justify-between bg-card z-10">
              <StoreCreateForm />
            </div>
            <StoreMobilePreview />
          </Card>
        </FormProvider>
      </main>

      <OnboardingFooter />
    </div>
  );
}
