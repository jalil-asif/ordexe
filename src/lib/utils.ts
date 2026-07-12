import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getBrandColor(color?: string, fallback = "#10B981"): string {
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

