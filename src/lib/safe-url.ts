const LINK_SCHEMES = new Set(["http:", "https:", "mailto:", "tel:"]);
const MEDIA_SCHEMES = new Set(["http:", "https:"]);

/** The scheme a browser would see; it ignores whitespace and control chars. */
function schemeOf(value: string): string | null {
  const compact = value.replace(/[\u0000- \u007f]/g, "");
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  return match ? `${match[1].toLowerCase()}:` : null;
}

/**
 * A merchant-supplied link, or "#" if it uses a scheme that could run script
 * on the storefront (javascript:, data:, ...). The API rejects these too; this
 * also covers values saved before it did. Mirrors ordexe-api url.schema.ts.
 */
export function safeHref(value: string | null | undefined): string {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return "#";
  const scheme = schemeOf(trimmed);
  return scheme === null || LINK_SCHEMES.has(scheme) ? trimmed : "#";
}

/** An http(s) media address (image, video embed), or undefined. */
export function safeMediaUrl(value: string | null | undefined): string | undefined {
  const trimmed = (value ?? "").trim();
  const scheme = schemeOf(trimmed);
  return scheme !== null && MEDIA_SCHEMES.has(scheme) ? trimmed : undefined;
}
