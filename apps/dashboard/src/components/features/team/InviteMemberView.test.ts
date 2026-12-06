import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import type { StoreRole } from "@/types/team";
import { InviteMemberView } from "./InviteMemberView";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {} }) }));

// What each role is called on the form.
const ADMIN = "Full access except owner-only actions";
const STAFF = "Can manage day-to-day operations";
const VIEWER = "Read-only access";

/** The invite form as a member who may hand out exactly these roles gets it. */
function formFor(manageableRoles: StoreRole[]) {
  const form = createElement(InviteMemberView, { storePublicId: "store-public-id" });
  const permissions = createElement(PermissionsProvider, { value: createPermissions([], { manageableRoles }) }, form);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, permissions));
}

describe("InviteMemberView", () => {
  it("offers an admin only the roles an admin may hand out: staff and viewer", () => {
    const html = formFor(["staff", "viewer"]);

    expect(html).toContain(STAFF);
    expect(html).toContain(VIEWER);
    expect(html).not.toContain(ADMIN);
  });

  it("offers the owner every role", () => {
    const html = formFor(["admin", "staff", "viewer"]);

    expect(html).toContain(ADMIN);
    expect(html).toContain(STAFF);
    expect(html).toContain(VIEWER);
  });

  it("offers a member who may hand out no role none", () => {
    const html = formFor([]);

    for (const description of [ADMIN, STAFF, VIEWER]) expect(html).not.toContain(description);
  });
});
