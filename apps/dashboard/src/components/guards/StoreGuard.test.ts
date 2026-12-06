import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { teamKeys } from "@/hooks/use-team";
import type { StoreMembership } from "@/types/team";
import { Permission } from "@/lib/permissions";
import { StoreGuard } from "./StoreGuard";

vi.mock("next/navigation", () => ({
  useParams: () => ({ storeId: "store-public-id" }),
  useRouter: () => ({ replace: () => {}, push: () => {} }),
}));

const STORE = "store-public-id";

/** The store layout's first gate, from a cache that holds this answer to "who am I in this store" (none: still on its way). */
function guarded(membership?: unknown) {
  const client = new QueryClient();
  if (membership) client.setQueryData(teamKeys.me(STORE), membership);
  const store = createElement(StoreGuard, null, createElement("p", null, "THE STORE"));
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, store));
}

describe("StoreGuard", () => {
  it("opens the store for a member whose answer has its list of permissions", () => {
    const membership: StoreMembership = {
      role: "staff",
      isOwner: false,
      permissions: [Permission.ORDERS_READ],
      manageableRoles: [],
    };

    expect(guarded(membership)).toContain("THE STORE");
  });

  it("asks to try again, and shows nothing of the store, when the answer has no list", () => {
    // What a dashboard gets from an API that has not been updated yet: no list, so no menu and no page could say what is allowed.
    const html = guarded({ role: "admin", isOwner: true });

    expect(html).toContain("check your access");
    expect(html).toContain("Try again");
    expect(html).not.toContain("THE STORE");
  });

  it("waits, with neither the store nor the error, while the answer is on its way", () => {
    const html = guarded();

    expect(html).not.toContain("THE STORE");
    expect(html).not.toContain("check your access");
  });
});
