import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Next only takes a literal matcher, so read the real one from the proxy.
const proxySource = readFileSync(
  new URL("../../../../apps/storefront/src/proxy.ts", import.meta.url),
  "utf8",
);
const matcher = new RegExp(
  `^${JSON.parse(proxySource.match(/matcher: \[\s*("[^\n]+"),/)![1])}$`,
);

describe("storefront proxy matcher", () => {
  it.each(["/", "/apisale", "/images-promo", "/healthzone", "/myshop/cart"])(
    "runs the proxy for %s",
    (path) => {
      expect(matcher.test(path)).toBe(true);
    },
  );

  it.each(["/api/x", "/_next/x", "/healthz", "/favicon.ico", "/logo.png", "/images/logo/logo.svg"])(
    "serves %s as-is",
    (path) => {
      expect(matcher.test(path)).toBe(false);
    },
  );
});
