import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { authQueryKey } from "@/hooks/use-auth";
import { teamKeys } from "@/hooks/use-team";
import type { StoreMembership } from "@/types/team";
import type { User } from "@/types/user";
import { UpgradeBanner } from "./UpgradeBanner";
import { Permission } from "@/lib/permissions";

const STORE = "store-public-id";

// The store's plan has the custom domain switched off; Pro has it on.
const plans = {
  features: [],
  plans: [
    {
      key: "pro",
      name: "Pro",
      description: null,
      isPopular: true,
      features: { "custom-domain": { enabled: true } },
      prices: [{ billingCycle: "monthly", unitPrice: "499" }],
    },
  ],
};
const user = { id: 9, stores: [{ publicId: STORE, plan: { name: "Basic", features: { "custom-domain": { enabled: false } }, endsAt: null } }] } as unknown as User;

/**
 * The banner as the stores list shows it: with no store layout around it, so nothing gave the page
 * the member's permissions. It must ask for its own store's.
 */
function banner(membership?: StoreMembership) {
  const client = new QueryClient();
  client.setQueryData(authQueryKey, user);
  client.setQueryData(["plans"], plans);
  if (membership) client.setQueryData(teamKeys.me(STORE), membership);
  const content = createElement(UpgradeBanner, { storePublicId: STORE, feature: "custom-domain" });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, content));
}

describe("UpgradeBanner", () => {
  it("offers the upgrade to a member who may manage billing", () => {
    const html = banner({ role: "admin", isOwner: true, permissions: [Permission.BILLING_READ, Permission.BILLING_MANAGE], manageableRoles: [] });

    expect(html).toContain("Upgrade to Pro");
    expect(html).toContain(">Upgrade</button>");
  });

  it("tells a member who may not to ask the owner, with no button", () => {
    const html = banner({ role: "admin", isOwner: false, permissions: [Permission.BILLING_READ], manageableRoles: [] });

    expect(html).toContain("Ask the store owner to upgrade to Pro");
    expect(html).not.toContain(">Upgrade</button>");
  });

  it("shows nothing until it is known who is asking", () => {
    expect(banner()).toBe("");
  });
});
