"use client";

import Link from "next/link";
import { MediaImage } from "@ordexe/ui/components/media-image";
import { NotFoundState } from "@ordexe/ui/components/not-found-state";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { useStoreSummary } from "@/components/features/storefront/shared/StoreSummaryProvider";

// A missing page, product or category inside a store, in the store's own
// colour and with its name and logo, but with none of its header and footer
// (they are in (shop)). An unknown store falls through to the app's not-found
// page. Shown by app/[storeSlug]/not-found.tsx, which loads it only when a 404
// is drawn.
export default function StoreNotFoundPage() {
  const sp = useStorefrontPath();
  // No summary (the API is down): Ordexe's colour, and no store name.
  const store = useStoreSummary();

  return (
    <NotFoundState
      accent={store?.brandColor}
      brand={
        store && (
          <Link href={sp()} className="inline-flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--nf-fg)] text-sm font-bold text-[var(--nf-bg)]">
              {store.logo ? (
                <MediaImage
                  src={store.logo}
                  alt=""
                  width={40}
                  height={40}
                  className="size-full object-cover"
                  loading="eager"
                />
              ) : (
                (store.name || "ST").substring(0, 2).toUpperCase()
              )}
            </span>
            {store.name}
          </Link>
        )
      }
      title="That page isn't here."
      description="The link may be old, or the page may have been removed."
      action={{ href: sp(), label: "Continue shopping" }}
    />
  );
}
