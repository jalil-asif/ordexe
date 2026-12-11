import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { Access } from "@/components/guards/Access";
import { authQueryKey } from "@/hooks/use-auth";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { seoKey } from "@/hooks/use-seo";
import { teamKeys } from "@/hooks/use-team";
import { storeQueryKey } from "@/hooks/use-stores";
import { appearanceQueryKey } from "@/hooks/use-website-design";
import { Permission } from "@/lib/permissions";
import type { User } from "@/types/user";
import { SeoSettingsView } from "./SeoSettingsView";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {} }) }));

const STORE = "store-public-id";

// A feature missing from a plan restricts nothing, so a plan that keeps the brand lists it off.
const BASIC = { "seo-branding-removal": { enabled: false } };
const PAID = { "seo-branding-removal": { enabled: true } };
const DROPZONE = "Drag an image here or click to select";

// Pro is the plan that takes the brand off; the member is the owner, who may change the plan.
const PLANS = {
  features: [],
  plans: [
    {
      key: "pro",
      name: "Pro",
      description: null,
      isPopular: true,
      features: { "seo-branding-removal": { enabled: true } },
      prices: [{ billingCycle: "monthly", unitPrice: "499" }],
    },
  ],
};
const OWNER = { role: "admin", isOwner: true, permissions: [Permission.BILLING_READ, Permission.BILLING_MANAGE], manageableRoles: [] };

/** The SEO view (its page's Access is PageGates.test) for a store whose plan has these features. */
function seoView(
  features: Record<string, { enabled: boolean }>,
  store: object = {},
  seo: object = {},
) {
  const client = new QueryClient();
  client.setQueryData(authQueryKey, { id: 9, stores: [{ publicId: STORE, plan: { name: "Basic", features, endsAt: null } }] } as unknown as User);
  client.setQueryData(["plans"], PLANS);
  client.setQueryData(teamKeys.me(STORE), OWNER);
  client.setQueryData(storeQueryKey(STORE), { publicId: STORE, name: "Shapla", slug: "shapla", meta: {}, ...store });
  client.setQueryData(appearanceQueryKey(STORE), { name: "Shapla", description: "Handmade bags" });
  client.setQueryData(seoKey(STORE), { seoTitle: null, seoDescription: null, allowIndexing: true, seoImage: null, favicon: null, seoPlaceholder: null, ...seo });
  const page = createElement(SeoSettingsView, { storePublicId: STORE });
  const access = createElement(Access, { read: Permission.STORES_UPDATE }, page);
  const permissions = createElement(PermissionsProvider, { value: createPermissions([Permission.STORES_READ, Permission.STORES_UPDATE]) }, access);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, permissions));
}

describe("SeoSettingsView", () => {
  it("shows the switch, the limits and the sharing fields on a plan that has SEO and the SEO branding removal", () => {
    const html = seoView(PAID);

    expect(html).toContain("Allow store to appear in public directory and search results");
    expect(html).toContain("Social sharing image and SEO");
    expect(html).toContain("0/70");
    expect(html).toContain("0/160");
    for (const label of ["Image", "Home page title", "Meta description", "Favicon"]) expect(html).toContain(label);
    // The dropzones say their folder's limit.
    expect(html).toContain("up to 500KB");
    expect(html).toContain("up to 100KB");
    // This page has no view-only mode: Access gives it the edit rights, so the switch is live.
    expect(html).not.toContain(`data-disabled=""`);
  });

  it("has a Custom code card for site verification tags on every plan with SEO, and says which are accepted", () => {
    for (const html of [seoView(PAID), seoView(BASIC)]) {
      expect(html).toContain("Custom code");
      expect(html).toContain("Meta tags in head");
      expect(html).toContain("google-site-verification");
      expect(html).toContain("Google, Bing, Yandex, Pinterest, Facebook, Naver and Baidu, and a keywords tag");
      // Any other service: who to ask.
      expect(html).toContain(`href="mailto:support@ordexe.app"`);
    }
    expect(seoView({ seo: { enabled: false } })).not.toContain("Custom code");
  });

  it("previews the link in a WhatsApp chat with the brand, the store's name and its description", () => {
    const html = seoView(BASIC);

    expect(html).toContain("How your store link looks in a WhatsApp chat");
    expect(html).toContain("Shapla | Ordexe");
    expect(html).toContain("Handmade bags | Ordexe");
  });

  it("gives every plan the sharing image's dropzone; the plans without the SEO branding removal also get two upgrade banners", () => {
    const basic = seoView(BASIC);

    // One banner at the image, one under the preview, which still shows the brand.
    expect(basic.split("Upgrade to Pro")).toHaveLength(3);
    expect(basic).toContain("Preview your own image.");
    expect(basic).toContain("Remove “Ordexe” branding.");
    // Both dropzones are there: the image's is free to try, the favicon's is not the plan's to give.
    expect(basic.split(DROPZONE)).toHaveLength(3);

    const paid = seoView(PAID);
    expect(paid).not.toContain("Upgrade to");
    expect(paid.split(DROPZONE)).toHaveLength(3);
  });

  it("shows the SEO placeholder made from the store's name where no sharing image is uploaded", () => {
    const html = seoView(BASIC, {}, { seoPlaceholder: "https://cdn.test/stores/s/seo-placeholder/c.png" });
    expect(html).toContain(`src="https://cdn.test/stores/s/seo-placeholder/c.png"`);
    expect(html).not.toContain("share-placeholder");
  });

  it("shows the plain Ordexe image for a store that has no SEO placeholder yet", () => {
    expect(seoView(BASIC)).toContain(`src="/images/share-placeholder.png"`);
  });

  it("drops the brand from the preview's text on a plan that removes it, and still shows the SEO placeholder", () => {
    const html = seoView(PAID);

    expect(html).toContain("Shapla");
    expect(html).not.toContain("| Ordexe");
    expect(html).toContain(`src="/images/share-placeholder.png"`);
  });

  it("offers to connect a domain, until the store has one", () => {
    expect(seoView(BASIC)).toContain("Connect a domain");
    expect(seoView(BASIC, { primaryDomain: "shapla.com" })).not.toContain("Connect a domain");
  });

  it("shows no form on a plan without SEO", () => {
    const html = seoView({ seo: { enabled: false } });

    expect(html).not.toContain("Allow store to appear");
    expect(html).not.toContain("WhatsApp chat");
  });
});
