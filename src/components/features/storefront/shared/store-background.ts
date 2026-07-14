import type { CSSProperties } from "react";
import type { StoreAppearance } from "@/types/storefront";

const BACKGROUND_PRESETS: Record<string, string> = {
  slate: "#0f172a",
  zinc: "#18181b",
};

export function getStoreBackgroundStyle(
  store: Pick<StoreAppearance, "backgroundColor"> | null | undefined,
): CSSProperties | undefined {
  const color = store?.backgroundColor
    ? BACKGROUND_PRESETS[store.backgroundColor]
    : undefined;
  return color ? { backgroundColor: color } : undefined;
}
