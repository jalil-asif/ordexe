import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import type { StoreMembership } from "@/types/team";
import { teamKeys, useTeamInvites } from "./use-team";

const STORE = "store-public-id";

/** What the invitations query does for this membership: "fetching" asks the API, "idle" never does. */
function invitesFetchStatus(membership?: StoreMembership) {
  const client = new QueryClient();
  if (membership) client.setQueryData(teamKeys.me(STORE), membership);
  const Probe = () => createElement("span", null, useTeamInvites(STORE).fetchStatus);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
}

describe("useTeamInvites", () => {
  it("asks for the invitations for the owner and admins", () => {
    expect(invitesFetchStatus({ role: "admin", isOwner: true })).toContain("fetching");
    expect(invitesFetchStatus({ role: "admin", isOwner: false })).toContain("fetching");
  });

  it("never asks for them for staff, viewers, or before the membership is known", () => {
    expect(invitesFetchStatus({ role: "staff", isOwner: false })).toContain("idle");
    expect(invitesFetchStatus({ role: "viewer", isOwner: false })).toContain("idle");
    expect(invitesFetchStatus()).toContain("idle");
  });
});
