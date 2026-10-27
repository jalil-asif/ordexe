import { headers } from "next/headers";
import { classifyHost, normalizeHost, type HostKind } from "@ordexe/shared/lib/storefront-host";

/** The host this request was made to, its kind and its public origin. */
export async function getRequestHost(): Promise<{
  host: string;
  kind: HostKind;
  origin: string;
}> {
  const host = normalizeHost((await headers()).get("host"));
  // Production is always HTTPS; in development keep the app's port.
  const app = new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
  const origin =
    process.env.NODE_ENV === "production"
      ? `https://${host}`
      : `${app.protocol}//${host}${app.port ? `:${app.port}` : ""}`;
  return { host, kind: classifyHost(host), origin };
}
