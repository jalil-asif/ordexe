import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { billingKeys } from "@/hooks/use-billing";
import { teamKeys } from "@/hooks/use-team";
import { Permission } from "@/lib/permissions";
import type { StoreMembership } from "@/types/team";
import { BillingDetailsForm } from "./BillingDetailsForm";

const STORE = "store-public-id";

const details = {
  name: "Shapla Lifestyle",
  email: "accounts@example.com",
  phone: "+8801712345678",
  address: "House 1, Road 2",
  city: "Dhaka",
  state: "Dhaka",
  postcode: "1205",
};

/**
 * The form as the upgrade dialog shows it: above every store's layout, so nothing
 * around it hands down the member's permissions. It has to ask for its own store's.
 */
function form(membership?: StoreMembership) {
  const client = new QueryClient();
  client.setQueryData(billingKeys.details(STORE), { details });
  if (membership) client.setQueryData(teamKeys.me(STORE), membership);
  const content = createElement(BillingDetailsForm, { storePublicId: STORE, submitLabel: "Save and continue" });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, content));
}

describe("BillingDetailsForm outside the store layout", () => {
  it("can be filled in and saved by a member who may manage billing", () => {
    const html = form({
      role: "admin",
      isOwner: true,
      permissions: [Permission.BILLING_READ, Permission.BILLING_MANAGE],
      manageableRoles: [],
    });

    expect(html).toContain("Save and continue");
    expect(html).not.toContain('disabled=""');
  });

  it("is only to look at for a member who may not", () => {
    const html = form({
      role: "admin",
      isOwner: false,
      permissions: [Permission.BILLING_READ],
      manageableRoles: [],
    });

    expect(html).toContain("accounts@example.com");
    expect(html).toContain('disabled=""');
    expect(html).not.toContain("Save and continue");
  });

  it("is only to look at until it is known who is asking", () => {
    const html = form();

    expect(html).toContain('disabled=""');
    expect(html).not.toContain("Save and continue");
  });
});
