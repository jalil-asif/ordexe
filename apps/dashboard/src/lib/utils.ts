import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DEFAULT_BRAND_COLOR } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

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
  const value = Number(amount) || 0;
  const whole = Number.isInteger(value);
  return `${getCurrencySymbol(currencyCode)}${value.toLocaleString("en-US", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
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
