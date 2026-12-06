import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { teamKeys } from "@/hooks/use-team";
import type { StoreMembership } from "@/types/team";
import { useMemberPermissions } from "./StorePermissions";
import { Permission } from "@/lib/permissions";

const STORE = "store-public-id";

/** What the dashboard concludes from the API's answer to "who am I in this store". No answer yet: no membership. */
function conclusion(membership?: StoreMembership) {
  const client = new QueryClient();
  if (membership) client.setQueryData(teamKeys.me(STORE), membership);
  const Probe = () => {
    const permissions = useMemberPermissions(STORE);
    const words = [
      `status=${permissions.status}`,
      `owner=${permissions.isOwner}`,
      `read=${permissions.can(Permission.ORDERS_READ)}`,
      `update=${permissions.can(Permission.ORDERS_UPDATE)}`,
      `roles=${permissions.manageableRoles.join(",")}`,
    ];
    return createElement("span", null, words.join(" "));
  };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
}

describe("useMemberPermissions", () => {
  it("is exactly the list the API sent: the role name does not widen it", () => {
    // A role that is called admin, with only one permission: the dashboard follows the list.
    const html = conclusion({ role: "admin", isOwner: false, permissions: [Permission.ORDERS_READ], manageableRoles: ["staff", "viewer"] });

    expect(html).toContain("status=ready");
    expect(html).toContain("read=true");
    expect(html).toContain("update=false");
    expect(html).toContain("roles=staff,viewer");
    expect(html).toContain("owner=false");
  });

  it("knows the owner, who made the store, from the API", () => {
    const html = conclusion({ role: "admin", isOwner: true, permissions: [Permission.ORDERS_READ, Permission.ORDERS_UPDATE], manageableRoles: ["admin", "staff", "viewer"] });

    expect(html).toContain("owner=true");
    expect(html).toContain("update=true");
    expect(html).toContain("roles=admin,staff,viewer");
  });

  it("is none, and can do nothing, for an answer that came without a list (an API that does not send it yet)", () => {
    // The owner, even: with no list nothing is known, so nothing is shown.
    const html = conclusion({ role: "admin", isOwner: true } as StoreMembership);

    expect(html).toContain("status=none");
    expect(html).toContain("read=false");
    expect(html).toContain("update=false");
  });

  it("is loading, and can do nothing, until the API has answered", () => {
    const html = conclusion();

    expect(html).toContain("status=loading");
    expect(html).toContain("read=false");
    expect(html).toContain("roles=</span>");
  });
});
