import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { createPermissions, PermissionsProvider, type Permissions } from "@/hooks/use-permissions";
import { storeQueryKey } from "@/hooks/use-stores";
import { Permission } from "@/lib/permissions";
import type { Store } from "@ordexe/shared/types/store";
import { SettingsManager } from "./SettingsManager";

// The store hooks want a router for after a delete or a create.
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {} }) }));

const STORE = "store-public-id";

/** The general settings view (its page's Access is PageGates.test) as a member holding exactly these permissions sees it, from a cache that holds the store. */
function generalSettings(granted: Permission[], rest: Partial<Omit<Permissions, "can">> = {}) {
  const client = new QueryClient();
  client.setQueryData(storeQueryKey(STORE), { publicId: STORE, name: "Shapla", slug: "shapla", meta: {} } as unknown as Store);
  const page = createElement(SettingsManager, { storePublicId: STORE });
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted, rest) }, page);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, permissions));
}

describe("SettingsManager (General settings)", () => {
  it("shows the store's settings", () => {
    expect(generalSettings([Permission.STORES_READ, Permission.STORES_UPDATE])).toContain("General Settings");
  });

  it("offers deleting the store to the owner alone, however much else a member may do", () => {
    // Admins hold stores.delete, but only the owner may delete the store, so the page asks who made it.
    const everything: Permission[] = [Permission.STORES_READ, Permission.STORES_UPDATE, Permission.STORES_DELETE];

    expect(generalSettings(everything)).toContain("Only the store owner");
    expect(generalSettings(everything, { isOwner: true })).not.toContain("Only the store owner");
  });
});
