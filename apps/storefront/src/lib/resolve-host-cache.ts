import { internalApiHeaders } from "@ordexe/shared/lib/internal-api";
/**
 * Host → store lookup for the proxy, with a small in-process cache. The
 * proxy runs in the Node.js runtime, so module state lives for the process.
 * Domain changes reach storefronts within the hit TTL (60s).
 */
export interface ResolvedHost {
  slug: string;
  canonicalHost: string;
}

/** `null` = no store for this host; `"error"` = API unreachable. */
export type ResolveResult = ResolvedHost | null | "error";

const TTL_HIT_MS = 60_000;
const TTL_MISS_MS = 30_000;
const TTL_ERROR_MS = 5_000;
const MAX_ENTRIES = 5_000;
const TIMEOUT_MS = 1_500;

const RESOLVE_BASE_URL = (
  process.env.STOREFRONT_RESOLVE_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  ""
).replace(/\/$/, "");

const cache = new Map<string, { value: ResolveResult; expires: number }>();
const inflight = new Map<string, Promise<ResolveResult>>();

async function fetchResolve(host: string): Promise<ResolveResult> {
  try {
    const response = await fetch(
      `${RESOLVE_BASE_URL}/storefront-hosts/resolve?host=${encodeURIComponent(host)}`,
      {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
        headers: internalApiHeaders(),
      },
    );
    if (response.status === 404) return null;
    if (!response.ok) return "error";
    const { data } = (await response.json()) as { data: ResolvedHost };
    return { slug: data.slug, canonicalHost: data.canonicalHost.toLowerCase() };
  } catch {
    return "error";
  }
}

export function resolveHostCached(host: string): Promise<ResolveResult> {
  const hit = cache.get(host);
  if (hit && hit.expires > Date.now()) return Promise.resolve(hit.value);

  let pending = inflight.get(host);
  if (!pending) {
    pending = fetchResolve(host).then((value) => {
      if (cache.size >= MAX_ENTRIES) {
        cache.delete(cache.keys().next().value as string);
      }
      const ttl = value === null ? TTL_MISS_MS : value === "error" ? TTL_ERROR_MS : TTL_HIT_MS;
      cache.set(host, { value, expires: Date.now() + ttl });
      inflight.delete(host);
      return value;
    });
    inflight.set(host, pending);
  }
  return pending;
}
