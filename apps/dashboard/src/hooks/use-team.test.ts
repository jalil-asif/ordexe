import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { Permission } from "@/lib/permissions";
import { createPermissions, PermissionsProvider, type Permissions } from "./use-permissions";
import { teamKeys, useStoreMemberRole, useTeamInvites } from "./use-team";

const STORE = "store-public-id";

/** What the invitations query does for this member: "fetching" asks the API, "idle" never does. */
function invitesFetchStatus(granted: Permission[], rest: Partial<Omit<Permissions, "can">> = {}) {
  const Probe = () => createElement("span", null, useTeamInvites(STORE).fetchStatus);
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted, rest) }, createElement(Probe));
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, permissions));
}

describe("useStoreMemberRole", () => {
  it("asks again when the tab regains focus, though the app turns that off for every other query", () => {
    // The app's own default: no refetch on focus.
    const client = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });
    const Probe = () => {
      useStoreMemberRole(STORE);
      return null;
    };

    renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));

    // So a permission given while the tab was open shows without a reload. (An observer option, which the query keeps.)
    const options = client.getQueryCache().find({ queryKey: teamKeys.me(STORE) })?.options as
      | { refetchOnWindowFocus?: boolean }
      | undefined;
    expect(options?.refetchOnWindowFocus).toBe(true);
  });
});

describe("useTeamInvites", () => {
  it("asks for the invitations for a member who may read them", () => {
    expect(invitesFetchStatus([Permission.INVITES_READ])).toContain("fetching");
  });

  it("never asks for them for a member who may not: the API would refuse, whatever else they may do", () => {
    expect(invitesFetchStatus([Permission.MEMBERS_READ, Permission.INVITES_CREATE, Permission.INVITES_REVOKE])).toContain("idle");
  });

  it("never asks for them before the permissions are known", () => {
    expect(invitesFetchStatus([], { status: "loading" })).toContain("idle");
  });
});
