export const INK = "#1C2B33";
const WHITE = "#FFFFFF";

/**
 * White or the dark ink, whichever reads better on a hex colour (#0066FF or
 * #06F). Any other kind of colour gets white.
 */
export function readableOn(color: string): string {
  const hex = color.startsWith("#") ? color.slice(1) : "";
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return WHITE;

  const [r, g, b] = [0, 2, 4].map((i) => {
    const channel = parseInt(full.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  // Contrast with white is 1.05 / (L + 0.05); with the ink (L = 0.022) it is
  // (L + 0.05) / 0.072. The ink wins above L = 0.225.
  return luminance > 0.225 ? INK : WHITE;
}
