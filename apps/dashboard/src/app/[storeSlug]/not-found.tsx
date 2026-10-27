"use client";

import { StorefrontEmptyState } from "@/components/features/storefront/shared/StorefrontEmptyState";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

// A missing product or category inside a store: shown with the store's
// header and footer, with a way back to the store. An unknown store falls
// through to the app's not-found page.
export default function StoreNotFound() {
  const sp = useStorefrontPath();
  return (
    <StorefrontEmptyState
      icon="🔍"
      title="We couldn't find that"
      description="It may have been removed, or the link may be wrong."
      backHref={sp()}
    />
  );
}
