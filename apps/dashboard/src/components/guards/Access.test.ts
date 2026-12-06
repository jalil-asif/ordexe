import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createPermissions, PermissionsProvider, type Permissions } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { Access, Can } from "./Access";

/** This part of a page as a member holding exactly these permissions gets it. */
function seenBy(granted: Permission[], content: ReactNode, rest: Partial<Omit<Permissions, "can">> = {}) {
  const permissions = createPermissions(granted, rest);
  return renderToStaticMarkup(createElement(PermissionsProvider, { value: permissions }, content));
}

// A form that is read with products.read and changed with products.update, and a Delete that needs its own permission.
const form = createElement(
  Access,
  { read: Permission.PRODUCTS_READ, edit: Permission.PRODUCTS_UPDATE },
  createElement("p", null, "THE FORM"),
  createElement(Can, null, createElement("button", null, "Save")),
  createElement(Can, { permission: Permission.PRODUCTS_DELETE }, createElement("button", null, "Delete")),
);

describe("Access", () => {
  it("is Access Denied, with no form, without the read permission", () => {
    // Being allowed to change it is not enough to see it.
    const html = seenBy([Permission.PRODUCTS_UPDATE], form);

    expect(html).toContain("Access Denied");
    expect(html).not.toContain("THE FORM");
  });

  it("is view only with the read permission alone: the form, disabled, and none of its buttons", () => {
    const html = seenBy([Permission.PRODUCTS_READ], form);

    expect(html).toContain("View only");
    expect(html).toContain('<fieldset disabled=""');
    expect(html).toContain("THE FORM");
    expect(html).not.toContain("Save");
    expect(html).not.toContain("Delete");
    expect(html).not.toContain("Access Denied");
  });

  it("is editable with the edit permission: no note, nothing disabled, and Save", () => {
    const html = seenBy([Permission.PRODUCTS_READ, Permission.PRODUCTS_UPDATE], form);

    expect(html).toContain("THE FORM");
    expect(html).toContain("Save");
    expect(html).not.toContain("View only");
    expect(html).not.toContain("<fieldset");
  });

  it("shows a button that names a permission only to a member who has it", () => {
    expect(seenBy([Permission.PRODUCTS_READ, Permission.PRODUCTS_UPDATE, Permission.PRODUCTS_DELETE], form)).toContain("Delete");
    expect(seenBy([Permission.PRODUCTS_READ, Permission.PRODUCTS_UPDATE], form)).not.toContain("Delete");
  });

  it("has no view-only mode when no edit permission is given: reading is changing", () => {
    const page = createElement(Access, { read: Permission.CSV_IMPORT }, createElement(Can, null, createElement("button", null, "Import")));
    const html = seenBy([Permission.CSV_IMPORT], page);

    expect(html).toContain("Import");
    expect(html).not.toContain("View only");
  });

  it("waits while the permissions load: neither the form nor Access Denied", () => {
    const html = seenBy([Permission.PRODUCTS_READ, Permission.PRODUCTS_UPDATE], form, { status: "loading" });

    expect(html).toContain("Loading...");
    expect(html).not.toContain("THE FORM");
    expect(html).not.toContain("Access Denied");
  });

  it("hides what needs the page's edit rights when it is outside any Access", () => {
    expect(seenBy([Permission.PRODUCTS_UPDATE], createElement(Can, null, "A BUTTON"))).not.toContain("A BUTTON");
  });

  it("fails loudly outside the store layout, where nobody gave it the member's permissions", () => {
    expect(() => renderToStaticMarkup(form)).toThrow("usePermissions must be used inside");
  });
});
