/** Money, numbers, currency and brand colour as the dashboard and storefront show them. */
import numbro from "numbro";
import { DEFAULT_BRAND_COLOR } from "./constants";

export function getBrandColor(
  color?: string,
  fallback = DEFAULT_BRAND_COLOR,
): string {
  if (
    color &&
    (color.startsWith("#") ||
      color.startsWith("rgb") ||
      color.startsWith("hsl"))
  ) {
    return color;
  }
  return fallback;
}

/**
 * Money as the storefront shows it: symbol first, thousands separated, and
 * decimals only when there are any (৳1,200, ৳99.50).
 */
export function formatMoney(
  amount: number | string | null | undefined,
  currencyCode: string = "BDT",
): string {
  const value = numbro(Number(amount) || 0).format({
    thousandSeparated: true,
    mantissa: 2,
    optionalMantissa: true,
  });
  return `${getCurrencySymbol(currencyCode)}${value}`;
}

/**
 * Counts and plain amounts, thousands separated, with at most two decimals
 * and no trailing zeros: 1234 → "1,234", 60.5 → "60.5", 0.1 + 0.2 → "0.3".
 */
export function formatNumber(value: number | string | null | undefined): string {
  return numbro(Number(value) || 0).format({
    thousandSeparated: true,
    mantissa: 2,
    optionalMantissa: true,
    trimMantissa: true,
  });
}

/** "/ 2 PCS" after a price per unit, "/ PERSON" for one; "" without a unit. */
export function perUnit(
  unitValue: number | string | null | undefined,
  unit: string | null | undefined,
): string {
  if (!unit) return "";
  const value = Number(unitValue);
  return `/ ${value === 1 ? "" : `${formatNumber(value)} `}${unit.toUpperCase()}`;
}

export function getCurrencySymbol(currencyCode: string = "BDT"): string {
  try {
    const parts = Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0);
    return parts.find((p) => p.type === "currency")?.value || "৳";
  } catch {
    return "৳";
  }
}
