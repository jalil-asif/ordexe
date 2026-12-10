import { describe, expect, it } from "vitest";
import { INK, readableOn } from "./contrast";

describe("readableOn", () => {
  it("puts white on dark and mid colours", () => {
    expect(readableOn("#000000")).toBe("#FFFFFF");
    expect(readableOn("#0066FF")).toBe("#FFFFFF"); // Ordexe's blue
    expect(readableOn("#0f766e")).toBe("#FFFFFF"); // a teal shop
    expect(readableOn("#767676")).toBe("#FFFFFF"); // the grey where white just still wins
  });

  it("puts the dark ink on light colours", () => {
    expect(readableOn("#FFFFFF")).toBe(INK);
    expect(readableOn("#FFD60A")).toBe(INK); // yellow
    expect(readableOn("#7CE0B8")).toBe(INK);
    expect(readableOn("#949494")).toBe(INK); // the grey where the ink just wins
  });

  it("reads three-digit hex and any case", () => {
    expect(readableOn("#fff")).toBe(INK);
    expect(readableOn("#06F")).toBe("#FFFFFF");
    expect(readableOn("#ffd60a")).toBe(INK);
  });

  it("gives white for anything that is not a hex colour", () => {
    expect(readableOn("rgb(255, 214, 10)")).toBe("#FFFFFF");
    expect(readableOn("hsl(50 100% 50%)")).toBe("#FFFFFF");
    expect(readableOn("#12345")).toBe("#FFFFFF");
    expect(readableOn("#fffff")).toBe("#FFFFFF"); // a digit short: not read as a pale colour
    expect(readableOn("")).toBe("#FFFFFF");
  });
});
