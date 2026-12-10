import { describe, expect, it } from "vitest";
import UnknownAdminPage from "./page";

describe("an unknown address inside the signed-in app", () => {
  it("answers 404, to show the dashboard's own not-found page and not the marketing one", () => {
    expect(() => UnknownAdminPage()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});
