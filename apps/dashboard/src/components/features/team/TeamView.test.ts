import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { authQueryKey } from "@/hooks/use-auth";
import { createPermissions, PermissionsProvider, type Permissions } from "@/hooks/use-permissions";
import { teamKeys } from "@/hooks/use-team";
import { Permission } from "@/lib/permissions";
import type { TeamInvite, TeamMember } from "@/types/team";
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

const invite = (id: number, email: string, role: TeamInvite["role"]): TeamInvite => ({
  id,
  publicId: `invite-${id}`,
  email,
  role,
  createdAt: DAY,
  expiresAt: DAY,
  isExpired: false,
});

/** The Team page as a member holding exactly these permissions sees it, from a cache that holds what the API answered. */
function teamPage(granted: Permission[], rest: Partial<Omit<Permissions, "can">> = {}, signedInUserId = 9) {
  const client = new QueryClient();
  // A plan with no staff limit, so the Invite button isn't locked. By default the signed-in user is 9: none of the members.
  const plan = { name: "Growth", features: { "max-staff-accounts": { enabled: true } }, endsAt: null };
  client.setQueryData(authQueryKey, { id: signedInUserId, stores: [{ publicId: STORE, plan }] } as unknown as User);
  client.setQueryData(teamKeys.members(STORE), {
    data: [member(1, "Owner", "admin", true), member(2, "Rina", "staff"), member(3, "Amin", "admin"), member(4, "Sana", "viewer")],
    total: 4,
  });
  // Even with the invitations in the cache, a member who may not read them must not be shown them.
  client.setQueryData(teamKeys.invites(STORE), {
    data: [invite(1, "pending@example.com", "staff"), invite(2, "future-admin@example.com", "admin")],
    total: 2,
  });
  const page = createElement(TeamView, { storePublicId: STORE });
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted, rest) }, page);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, permissions));
}

describe("TeamView", () => {
  it("shows a member who only reads the team its members: no invitations, no Invite button, no row actions", () => {
    const html = teamPage([Permission.MEMBERS_READ]);

    expect(html).toContain("Rina");
    expect(html).not.toContain("Access Denied");
    expect(html).not.toContain("Invitations");
    expect(html).not.toContain("pending@example.com");
    expect(html).not.toContain("Invite member");
    expect(html).not.toContain("Actions for");
  });

  it("shows the invitations to a member who may read them, and the Invite button only to one who may create them", () => {
    const reads = teamPage([Permission.MEMBERS_READ, Permission.INVITES_READ]);
    expect(reads).toContain("pending@example.com");
    expect(reads).not.toContain("Invite member");

    const creates = teamPage([Permission.MEMBERS_READ, Permission.INVITES_READ, Permission.INVITES_CREATE]);
    expect(creates).toContain("pending@example.com");
    expect(creates).toContain("Invite member");
  });

  it("gives an admin actions on the staff and viewers, not on the owner or another admin", () => {
    const html = teamPage([Permission.MEMBERS_READ, Permission.MEMBERS_UPDATE, Permission.MEMBERS_REMOVE, Permission.INVITES_READ, Permission.INVITES_CREATE], {
      manageableRoles: ["staff", "viewer"],
    });

    expect(html).toContain("Actions for Rina");
    expect(html).not.toContain("Actions for Amin");
    expect(html).not.toContain("Actions for Owner");
    expect(html).toContain("Invite member");
  });

  it("gives the owner actions on the admins too, still not on themself, and no way to leave", () => {
    const html = teamPage([Permission.MEMBERS_READ, Permission.MEMBERS_UPDATE, Permission.MEMBERS_REMOVE, Permission.INVITES_READ, Permission.INVITES_CREATE], {
      isOwner: true,
      manageableRoles: ["admin", "staff", "viewer"],
    });

    expect(html).toContain("Actions for Rina");
    expect(html).toContain("Actions for Amin");
    expect(html).not.toContain("Actions for Owner");
    expect(html).not.toContain("Leave store");
  });

  it("gives actions on an invitation only to a member who may renew or revoke it, and an admin none on an invitation to admin", () => {
    const reads = teamPage([Permission.MEMBERS_READ, Permission.INVITES_READ], { manageableRoles: ["staff", "viewer"] });
    expect(reads).toContain("pending@example.com");
    expect(reads).not.toContain("Actions for pending@example.com");

    const admin = teamPage([Permission.MEMBERS_READ, Permission.INVITES_READ, Permission.INVITES_CREATE, Permission.INVITES_REVOKE], {
      manageableRoles: ["staff", "viewer"],
    });
    expect(admin).toContain("Actions for pending@example.com");
    expect(admin).toContain("future-admin@example.com");
    expect(admin).not.toContain("Actions for future-admin@example.com");

    const owner = teamPage([Permission.MEMBERS_READ, Permission.INVITES_READ, Permission.INVITES_CREATE, Permission.INVITES_REVOKE], {
      isOwner: true,
      manageableRoles: ["admin", "staff", "viewer"],
    });
    expect(owner).toContain("Actions for future-admin@example.com");
  });

  it("gives no member actions on their own row, though they could on someone else with the same role", () => {
    // Rina is signed in, and may change staff and viewers: not herself.
    const html = teamPage([Permission.MEMBERS_READ, Permission.MEMBERS_UPDATE, Permission.MEMBERS_REMOVE], { manageableRoles: ["staff", "viewer"] }, 2);

    expect(html).not.toContain("Actions for Rina");
    expect(html).toContain("Actions for Sana");
  });

  it("lets everyone but the owner leave", () => {
    expect(teamPage([Permission.MEMBERS_READ])).toContain("Leave store");
  });

  it("shows no actions to a member who may neither change nor remove members, even for roles they could manage", () => {
    const html = teamPage([Permission.MEMBERS_READ, Permission.INVITES_READ], { manageableRoles: ["staff", "viewer"] });

    expect(html).not.toContain("Actions for");
  });
});
