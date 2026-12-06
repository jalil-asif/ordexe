import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { authQueryKey } from "@/hooks/use-auth";
import { teamKeys } from "@/hooks/use-team";
import type { StoreMembership, TeamInvite, TeamMember } from "@/types/team";
import type { User } from "@/types/user";
import { TeamView } from "./TeamView";

// The page only needs a router to leave a store.
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {} }) }));

const STORE = "store-public-id";
const DAY = "2026-12-06T00:00:00.000Z";

const member = (id: number, name: string, role: TeamMember["role"], isOwner = false): TeamMember => ({
  id,
  publicId: `member-${id}`,
  userId: id,
  name,
  email: `${name.toLowerCase()}@example.com`,
  avatarUrl: null,
  role,
  isOwner,
  status: "active",
  createdAt: DAY,
});

const invite: TeamInvite = {
  id: 1,
  publicId: "invite-1",
  email: "pending@example.com",
  role: "staff",
  createdAt: DAY,
  expiresAt: DAY,
  isExpired: false,
};

/** The Team page as someone with this membership sees it, from a cache that holds what the API answered. */
function teamPage(membership: StoreMembership) {
  const client = new QueryClient();
  // A plan with no staff limit, so the Invite button isn't locked.
  const plan = { name: "Growth", features: { "max-staff-accounts": { enabled: true } }, endsAt: null };
  client.setQueryData(authQueryKey, { id: 2, stores: [{ publicId: STORE, plan }] } as unknown as User);
  client.setQueryData(teamKeys.me(STORE), membership);
  client.setQueryData(teamKeys.members(STORE), {
    data: [member(1, "Owner", "admin", true), member(2, "Rina", "staff")],
    total: 2,
  });
  // Even with the invitations in the cache, staff must not be shown them.
  client.setQueryData(teamKeys.invites(STORE), { data: [invite], total: 1 });
  const page = createElement(TeamView, { storePublicId: STORE });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, page));
}

describe("TeamView", () => {
  it("shows staff the members, with no invitations, no Invite button and no Access Denied", () => {
    const html = teamPage({ role: "staff", isOwner: false });

    expect(html).toContain("Rina");
    expect(html).not.toContain("Access Denied");
    expect(html).not.toContain("Invitations");
    expect(html).not.toContain("pending@example.com");
    expect(html).not.toContain("Invite member");
  });

  it("shows an admin the members, the invitations and the Invite button", () => {
    const html = teamPage({ role: "admin", isOwner: false });

    expect(html).toContain("Rina");
    expect(html).toContain("Invitations");
    expect(html).toContain("pending@example.com");
    expect(html).toContain("Invite member");
    expect(html).not.toContain("Access Denied");
  });
});
