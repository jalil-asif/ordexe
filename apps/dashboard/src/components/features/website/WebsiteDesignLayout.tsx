"use client";

import { PropsWithChildren } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@ordexe/ui/components/button";
import { ExternalLinkIcon, EyeIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { useStore } from "@/hooks/use-stores";
import { useStoreAccess } from "@/hooks/use-store-access";
import { WebsitePhonePreview } from "@/components/features/website/WebsitePhonePreview";
import { StoreDesignProvider } from "./store-design-context";
import { getStorefrontUrl } from "@ordexe/shared/lib/storefront-url";

const DESIGN_TABS = [
  { label: "Storefront", segment: "storefront" },
  { label: "Checkout", segment: "checkout" },
  { label: "Appearance", segment: "appearance" },
  { label: "Menu", segment: "menu" },
];

interface WebsiteDesignLayoutProps extends PropsWithChildren {
  storePublicId: string;
}

export function WebsiteDesignLayout({
  storePublicId,
  children,
}: WebsiteDesignLayoutProps) {
  const pathname = usePathname() || "";

  const { store } = useStore(storePublicId);
  const { isReady, canEditWebsite } = useStoreAccess(storePublicId);

  const liveStoreUrl = store ? getStorefrontUrl(store) : "";
  // Nobody but the owner and admins may even read the appearance, so they get no tab for it.
  const tabs = DESIGN_TABS.filter((tab) => tab.segment !== "appearance" || canEditWebsite);

  return (
    <StoreDesignProvider storePublicId={storePublicId} canEdit={canEditWebsite}>
      <div className="space-y-6 pt-2 pb-16">
        {liveStoreUrl && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5 absolute right-6 top-5 max-sm:size-8 max-sm:rounded-sm"
          >
            <a href={liveStoreUrl} target="_blank" rel="noreferrer">
              <span className="max-sm:hidden">Preview store</span>
              <ExternalLinkIcon className="size-4" />
            </a>
          </Button>
        )}

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-6 sm:gap-8 border-b border-border pb-0 text-sm font-medium overflow-x-auto">
          {tabs.map((tab) => (
            <Link
              key={tab.segment}
              href={`/admin/stores/${storePublicId}/website/${tab.segment}`}
              className={`pb-3 -mb-px transition-colors whitespace-nowrap ${
                pathname.includes(`/${tab.segment}`)
                  ? "border-b-2 border-primary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {/* Two-Column Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-2">
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-6 w-full min-w-0">
            {isReady && !canEditWebsite && (
              <Alert>
                <EyeIcon className="h-4 w-4" />
                <AlertTitle>View only</AlertTitle>
                <AlertDescription>
                  Only the store owner and admins can change the website. You can see how it is set up here, and how
                  it looks in the preview.
                </AlertDescription>
              </Alert>
            )}
            {/* Read-only: every field, switch and button inside is disabled, so nothing can be changed or saved. */}
            <fieldset disabled={!canEditWebsite} className="m-0 min-w-0 space-y-6 border-0 p-0">
              {children}
            </fieldset>
          </div>

          {/* Right Phone Preview Column */}
          <div className="lg:col-span-5 w-full lg:sticky lg:top-6">
            <WebsitePhonePreview storePublicId={storePublicId} />
          </div>
        </div>
      </div>
    </StoreDesignProvider>
  );
}
