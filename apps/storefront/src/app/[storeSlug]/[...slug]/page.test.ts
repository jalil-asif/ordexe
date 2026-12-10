import { describe, expect, it } from "vitest";
import UnknownStorePage from "./page";

describe("an unknown path inside a store", () => {
  it("answers 404, so the store's own not-found page is shown and no search engine keeps it", () => {
    expect(() => UnknownStorePage()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});
