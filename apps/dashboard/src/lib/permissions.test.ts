import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The API's enum sits beside this repo in a developer's checkout. Without it (CI, a lone clone) there is nothing to compare.
const apiEnum = join(__dirname, "../../../../../ordexe-api/src/common/rbac/permissions.enum.ts");

/** The enum's members as "NAME = value" lines, whichever quotes the file uses. */
const membersIn = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/^\s*([A-Z_]+)\s*=\s*["']([a-z.-]+)["']/gm)].map(([, name, value]) => `${name} = ${value}`).sort();

describe.skipIf(!existsSync(apiEnum))("Permission", () => {
  it("is the API's enum: the same names with the same values, no more and no fewer", () => {
    // A name only here would hide a control from everyone, the owner too; a name only there could not be asked for.
    const api = membersIn(apiEnum);
    const web = membersIn(join(__dirname, "permissions.ts"));

    expect(api.length).toBeGreaterThan(40);
    expect(web).toEqual(api);
  });
});
