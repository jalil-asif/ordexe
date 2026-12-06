import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { storeQueryKey } from "@/hooks/use-stores";
import { teamKeys } from "@/hooks/use-team";
import type { StoreMembership } from "@/types/team";
import type { Store } from "@ordexe/shared/types/store";
import { SettingsManager } from "./SettingsManager";

// The store hooks want a router for after a delete or a create.
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {} }) }));

const STORE = "store-public-id";

/** General settings as someone with this membership gets them, from a cache that holds the store. */
function generalSettings(membership: StoreMembership) {
  const client = new QueryClient();
  client.setQueryData(teamKeys.me(STORE), membership);
  client.setQueryData(storeQueryKey(STORE), { publicId: STORE, name: "Shapla", slug: "shapla", meta: {} } as unknown as Store);
  const page = createElement(SettingsManager, { storePublicId: STORE });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, page));
}

describe("SettingsManager (General settings)", () => {
  it("is closed to staff", () => {
    const html = generalSettings({ role: "staff", isOwner: false });

    expect(html).toContain("Access Denied");
    expect(html).not.toContain("General Settings");
  });

  it("is open to the owner and to admins", () => {
    for (const membership of [{ role: "admin", isOwner: true }, { role: "admin", isOwner: false }] as const) {
      const html = generalSettings(membership);

      expect(html).toContain("General Settings");
      expect(html).not.toContain("Access Denied");
    }
  });
});
