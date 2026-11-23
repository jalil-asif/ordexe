import { describe, expect, it } from "vitest";
import { formatMoney, formatNumber, perUnit } from "./format";

describe("formatMoney", () => {
  it.each([
    [1200, "৳1,200"],
    ["998.9", "৳998.90"],
    ["1999.00", "৳1,999"],
    // Rounds to paisa first: 1.00, shown without decimals.
    [0.999, "৳1"],
    [null, "৳0"],
  ])("formats %p as %p", (amount, expected) => {
    expect(formatMoney(amount)).toBe(expected);
  });
});

describe("formatNumber", () => {
  it("separates thousands", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });

  it.each([
    [60.5, "60.5"],
    [0.1 + 0.2, "0.3"],
    [2.256, "2.26"],
  ])("keeps at most two decimals, without trailing zeros: %p as %p", (value, expected) => {
    expect(formatNumber(value)).toBe(expected);
  });
});

describe("perUnit", () => {
  it.each([
    [2, "pcs", "/ 2 PCS"],
    ["0.50", "kg", "/ 0.5 KG"],
    [1, "person", "/ PERSON"],
    [null, null, ""],
  ])("labels %p %p as %p", (value, unit, expected) => {
    expect(perUnit(value, unit)).toBe(expected);
  });
});
