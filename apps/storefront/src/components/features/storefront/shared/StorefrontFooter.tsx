import type { StoreAppearance } from "@ordexe/shared/types/storefront";
import Image from "next/image";
import { APP_URL } from "@ordexe/shared/lib/constants";
import { StoreSocialLinks } from "./StoreSocialLinks";

// Absolute: the storefront may be on a store subdomain or custom domain.
const ORDEXE_URL = APP_URL || "https://ordexe.app";

// Nothing to show when the layout could not read the store (an outage).
export function StorefrontFooter({ store }: { store?: StoreAppearance }) {
  if (!store) return null;

  return (
    <footer className="border-t border-border py-6 mt-auto bg-subtle/20 text-center text-xs text-muted-foreground space-y-3">
      <StoreSocialLinks
        communities={store.meta?.communities}
        storeName={store.name}
      />
      <p className="font-semibold text-foreground">
        &copy; {new Date().getFullYear()} - {store.name}
      </p>
      {store.showPoweredBy !== false && (
        <a
          href={ORDEXE_URL}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-subtle"
        >
          <Image
            src="/images/logo/logo.svg"
            alt=""
            width={16}
            height={16}
            className="size-4"
          />
          Create your Ordexe app
        </a>
      )}
    </footer>
  );
}
