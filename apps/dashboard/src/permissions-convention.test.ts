import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// One rule decides what a member sees and may do: the permission list the API sends (`useCan`,
// `<Can>`, `<Access>`). This keeps a second one, a role or a hook of a screen's own, from growing back.

const SRC = __dirname;

/** Every source file of the app that is not a test. */
const sources = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => ({ file: file.split("\\").join("/"), text: readFileSync(join(SRC, file), "utf8") }));

/** The files that name `pattern`. */
const using = (pattern: RegExp) => sources.filter(({ text }) => pattern.test(text)).map(({ file }) => file);

describe("how the dashboard decides what a member may do", () => {
  it("looks at the whole app, or the checks below would pass for nothing", () => {
    expect(using(/useCan/)).toEqual(expect.arrayContaining(["hooks/use-permissions.tsx", "components/features/csv/CsvActionButton.tsx"]));
    expect(sources.length).toBeGreaterThan(100);
  });

  it("has none of the old guards and flags: a screen asks useCan, <Can> or <Access>", () => {
    expect(using(/RoleGuard|useStoreAccess|isAdminMember|useCanEditWebsite|EditOnly/)).toEqual([]);
  });

  it("never compares a role to decide what to show: that is what the permission list is for", () => {
    expect(using(/\.role\s*[!=]==|[!=]==\s*STORE_ROLE|STORE_ROLE\.\w+\s*[!=]==/)).toEqual([]);
  });

  it("gives every store page a gate: an <Access> in the page, or in a layout above it", () => {
    const store = "app/(app)/admin/stores/[storeId]";
    const gated = (file: string) => sources.find((source) => source.file === file)?.text.includes("<Access ") ?? false;
    // Each layout from the page's folder up to the store's.
    const gatedAbove = (page: string) => {
      let folder = page.slice(0, page.lastIndexOf("/"));
      while (folder.length >= store.length) {
        if (gated(`${folder}/layout.tsx`)) return true;
        folder = folder.slice(0, folder.lastIndexOf("/"));
      }
      return false;
    };
    const pages = sources.map(({ file }) => file).filter((file) => file.startsWith(`${store}/`) && file.endsWith("/page.tsx"));

    // A page without one opens for any member, and the API answers it with errors.
    expect(pages.length).toBeGreaterThan(25);
    expect(pages.filter((page) => !gated(page) && !gatedAbove(page))).toEqual([]);
  });

  it("reads the raw membership only where the permissions are made", () => {
    const makers = ["hooks/use-team.ts", "components/guards/StorePermissions.tsx", "components/guards/StoreGuard.tsx"];

    expect(using(/useStoreMemberRole/).filter((file) => !makers.includes(file))).toEqual([]);
  });
});
