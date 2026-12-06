import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { teamKeys } from "@/hooks/use-team";
import { ApiError } from "@ordexe/shared/lib/https";
import { handleForbidden } from "./query.provider";

const STORE = "store-public-id";
const refused = new ApiError({ code: "FORBIDDEN", message: "You do not have permission" }, 403);

/** A cache that holds the member's membership and their team list, both fresh. */
function cache() {
  const client = new QueryClient();
  client.setQueryData(teamKeys.me(STORE), { role: "admin", isOwner: false, permissions: [], manageableRoles: [] });
  client.setQueryData(teamKeys.members(STORE), { data: [], total: 0 });
  return client;
}

const isStale = (client: QueryClient, key: readonly unknown[]) => client.getQueryState(key)?.isInvalidated;

describe("handleForbidden", () => {
  it("asks the membership again when a request is refused, so the pages follow a changed role", () => {
    const client = cache();

    handleForbidden(client, refused, teamKeys.members(STORE));

    expect(isStale(client, teamKeys.me(STORE))).toBe(true);
    // Only the membership: the list that was refused is not fetched again by this.
    expect(isStale(client, teamKeys.members(STORE))).toBe(false);
  });

  it("also asks again when a click, not a page, was refused", () => {
    const client = cache();

    handleForbidden(client, refused);

    expect(isStale(client, teamKeys.me(STORE))).toBe(true);
  });

  it("leaves the membership alone when the membership itself was refused, or it would ask forever", () => {
    const client = cache();

    handleForbidden(client, refused, teamKeys.me(STORE));

    expect(isStale(client, teamKeys.me(STORE))).toBe(false);
  });

  it("ignores every other failure: other 403s (a plan limit), other statuses and plain errors", () => {
    for (const error of [
      new ApiError({ code: "PLAN_LIMIT_REACHED", message: "Upgrade" }, 403),
      new ApiError({ code: "NOT_FOUND", message: "Gone" }, 404),
      new Error("offline"),
    ]) {
      const client = cache();

      handleForbidden(client, error, teamKeys.members(STORE));

      expect(isStale(client, teamKeys.me(STORE))).toBe(false);
    }
  });
});
