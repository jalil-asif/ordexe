import { headers } from "next/headers";
import { STOREFRONT_URL } from "@ordexe/shared/lib/constants";
import { classifyHost, normalizeHost, type HostKind } from "@ordexe/shared/lib/storefront-host";

/** The host this request was made to, its kind and its public origin. */
export async function getRequestHost(): Promise<{
  host: string;
  kind: HostKind;
  origin: string;
}> {
  const host = normalizeHost((await headers()).get("host"));
  // Production is always HTTPS; in development keep the storefront's port.
  const storefront = new URL(STOREFRONT_URL);
  const origin =
    process.env.NODE_ENV === "production"
      ? `https://${host}`
      : `${storefront.protocol}//${host}${storefront.port ? `:${storefront.port}` : ""}`;
  return { host, kind: classifyHost(host), origin };
}
