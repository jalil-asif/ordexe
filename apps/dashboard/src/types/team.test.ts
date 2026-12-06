import { describe, expect, it } from "vitest";
import { isAdminMember } from "./team";

describe("isAdminMember", () => {
  it("counts the owner, whatever the role, and the admin role", () => {
    expect(isAdminMember({ role: "admin", isOwner: true })).toBe(true);
    expect(isAdminMember({ role: "staff", isOwner: true })).toBe(true);
    expect(isAdminMember({ role: "admin", isOwner: false })).toBe(true);
  });

  it("leaves out staff, viewers and a membership that has not loaded", () => {
    expect(isAdminMember({ role: "staff", isOwner: false })).toBe(false);
    expect(isAdminMember({ role: "viewer", isOwner: false })).toBe(false);
    expect(isAdminMember(undefined)).toBe(false);
    expect(isAdminMember(null)).toBe(false);
  });
});
