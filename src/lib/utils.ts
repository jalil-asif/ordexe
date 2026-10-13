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
