import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { CsvActionButton } from "./CsvActionButton";

const STORE = "store-public-id";

/** One of the CSV buttons as a member holding exactly these permissions gets it. */
function buttonFor(action: "import" | "export" | "history", granted: Permission[]) {
  const button = createElement(CsvActionButton, { storePublicId: STORE, action });
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, button);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, permissions));
}

// Importing and its history need csv.import; exporting needs csv.export: the two are not the same.
const buttons = [
  { action: "import", label: "Import", needs: Permission.CSV_IMPORT, other: Permission.CSV_EXPORT },
  { action: "history", label: "History", needs: Permission.CSV_IMPORT, other: Permission.CSV_EXPORT },
  { action: "export", label: "Export", needs: Permission.CSV_EXPORT, other: Permission.CSV_IMPORT },
] as const;

describe("CsvActionButton", () => {
  it.each(buttons)("$label shows for a member who has $needs", ({ action, label, needs }) => {
    expect(buttonFor(action, [needs])).toContain(label);
  });

  it.each(buttons)("$label is hidden from a member who has only $other", ({ action, label, other }) => {
    expect(buttonFor(action, [other])).not.toContain(label);
  });

  it.each(buttons)("$label is hidden from a member who has neither", ({ action, label }) => {
    expect(buttonFor(action, [])).not.toContain(label);
  });
});
