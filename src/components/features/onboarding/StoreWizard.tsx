"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { OnboardingNavbar } from "./OnboardingNavbar";
import { OnboardingFooter } from "./OnboardingFooter";
import {
  StoreCreateForm,
  BRAND_THEMES,
  type BrandTheme,
} from "./StoreCreateForm";
import { StoreMobilePreview } from "./StoreMobilePreview";
import { toast } from "sonner";

export function StoreWizard() {
  const router = useRouter();
  const [storeName, setStoreName] = useState("Khayrul Technext");
  const [phone, setPhone] = useState("1712345678");
  const [slug, setSlug] = useState("khayrultechnext");
  const [selectedTheme, setSelectedTheme] = useState<BrandTheme>(
    BRAND_THEMES[0],
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleStoreNameChange = (val: string) => {
    setStoreName(val);
    // Auto-generate slug from store name
    const generatedSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 30);
    setSlug(generatedSlug);
  };

  const handleSubmit = () => {
    setIsLoading(true);
    toast.success("Storefront Created!", {
      description: `Ordexe environment for "${storeName}" has been provisioned.`,
    });
    setTimeout(() => {
      router.push("/onboarding/subscribe");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-subtle flex flex-col font-sans selection:bg-primary/20 selection:text-primary relative overflow-hidden">
      <OnboardingNavbar step={2} totalSteps={3} stepTitle="Create Storefront" />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-10 z-10">
        <Card className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden p-0 rounded-2xl">
          <div className="lg:col-span-6 flex flex-col justify-between bg-card z-10">
            <StoreCreateForm
              storeName={storeName}
              onStoreNameChange={handleStoreNameChange}
              phone={phone}
              onPhoneChange={setPhone}
              slug={slug}
              onSlugChange={setSlug}
              selectedTheme={selectedTheme}
              onThemeChange={setSelectedTheme}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </div>
          <StoreMobilePreview
            storeName={storeName}
            slug={slug}
            selectedTheme={selectedTheme}
          />
        </Card>
      </main>

      <OnboardingFooter />
    </div>
  );
}
