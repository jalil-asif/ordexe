import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { DEFAULT_BRAND_COLOR } from "./constants"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getBrandColor(color?: string, fallback = DEFAULT_BRAND_COLOR): string {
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

