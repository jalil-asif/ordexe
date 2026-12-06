import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { storeQueryKey } from "@/hooks/use-stores";
import { teamKeys } from "@/hooks/use-team";
import type { StoreMembership } from "@/types/team";
import type { Store } from "@ordexe/shared/types/store";
import { WebsiteDesignLayout } from "./WebsiteDesignLayout";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/stores/store-public-id/website/storefront",
  useRouter: () => ({ replace: () => {}, push: () => {} }),
}));
// The phone preview loads the storefront; it is not what is under test.
vi.mock("./WebsitePhonePreview", () => ({ WebsitePhonePreview: () => null }));

const STORE = "store-public-id";

/** The website pages' shared frame as someone with this membership gets it, around a stand-in editor. */
function frame(membership: StoreMembership) {
  const client = new QueryClient();
  client.setQueryData(teamKeys.me(STORE), membership);
  client.setQueryData(storeQueryKey(STORE), { publicId: STORE, name: "Shapla", slug: "shapla" } as unknown as Store);
  const page = createElement(WebsiteDesignLayout, { storePublicId: STORE }, createElement("div", null, "THE EDITOR"));
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, page));
}

describe("WebsiteDesignLayout", () => {
  it("gives staff a view-only page: a note, a disabled editor and no Appearance tab", () => {
    const html = frame({ role: "staff", isOwner: false });

    expect(html).toContain("View only");
    expect(html).toContain('<fieldset disabled=""');
    expect(html).toContain("THE EDITOR");
    expect(html).toContain("Storefront");
    expect(html).not.toContain("Appearance");
  });

  it("gives the owner and admins an editor they can use, with every tab", () => {
    for (const membership of [{ role: "admin", isOwner: true }, { role: "admin", isOwner: false }] as const) {
      const html = frame(membership);

      expect(html).not.toContain("View only");
      expect(html).not.toContain('<fieldset disabled=""');
      expect(html).toContain("THE EDITOR");
      expect(html).toContain("Appearance");
    }
  });
});
