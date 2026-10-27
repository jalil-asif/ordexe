import { headers } from "next/headers";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import { STOREFRONT_HEADERS } from "@ordexe/shared/lib/storefront-host";

/** How this storefront request is addressed. Server components only. */
export async function getStorefrontBase(slug: string): Promise<StorefrontBase> {
  const h = await headers();
  const isHost = h.get(STOREFRONT_HEADERS.mode) === "host";
  return {
    mode: isHost ? "host" : "path",
    slug,
    host: isHost ? h.get(STOREFRONT_HEADERS.host) : null,
    canonicalHost: isHost ? h.get(STOREFRONT_HEADERS.canonicalHost) : null,
  };
}
