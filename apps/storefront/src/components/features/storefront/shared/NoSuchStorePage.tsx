"use client";

import { NotFoundState, OrdexeBrand } from "@ordexe/ui/components/not-found-state";
import { APP_URL } from "@ordexe/shared/lib/constants";
import { formatStoreAddress } from "@ordexe/shared/lib/storefront-host";

/**
 * A path outside any store, or a store that does not exist. A missing page,
 * product or category inside a store has its own (StoreNotFoundPage). Shown by
 * app/not-found.tsx, which loads it only when a 404 is drawn.
 */
export default function NoSuchStorePage() {
  // A plain link to the app: "/" on this host would come straight back here.
  const app = APP_URL || "/";
  return (
    <NotFoundState
      brand={<OrdexeBrand href={app} />}
      title="There's no store at this address."
      description="Check the link, or ask the seller for their store address."
      action={{ href: app, label: "Go to Ordexe" }}
      hint={
        <>
          Store addresses look like{" "}
          <code className="rounded bg-[var(--nf-fg)]/15 px-1.5 py-0.5 font-mono text-[13px]">
            {formatStoreAddress("storename")}
          </code>
        </>
      }
    />
  );
}
