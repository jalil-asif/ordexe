import { Parser } from "htmlparser2";

/**
 * Product descriptions are stored as HTML produced by the rich text editor.
 * Older records hold plain text, so every reader goes through these helpers
 * instead of touching the raw string. To render the HTML, clean it first with
 * sanitizeRichText (rich-text-sanitize.ts, server only).
 */

const HTML_TAG_PATTERN = /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?>/i;
const BLOCK_BOUNDARY_PATTERN = /<\/?(?:p|h[1-6]|li|ul|ol|blockquote|div)(?:\s[^>]*)?>|<br\s*\/?>/gi;

function isRichTextHtml(value: string): boolean {
  return HTML_TAG_PATTERN.test(value);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Converts legacy plain text into paragraphs the editor can load.
 * Every line becomes its own paragraph so block formatting (headings, lists)
 * applies per line rather than to the whole description.
 */
function plainTextToHtml(text: string): string {
  return text
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
}

/** Returns HTML regardless of whether the stored value is HTML or legacy plain text. */
export function toRichTextHtml(value: string | null | undefined): string {
  if (!value) return "";
  return isRichTextHtml(value) ? value : plainTextToHtml(value);
}

/** The text a reader sees: tags gone, entities decoded ("&amp;" becomes "&"), script and style dropped. */
function htmlToText(html: string): string {
  let text = "";
  let inScriptOrStyle = false;
  const parser = new Parser({
    onopentag: (name) => {
      if (name === "script" || name === "style") inScriptOrStyle = true;
    },
    onclosetag: (name) => {
      if (name === "script" || name === "style") inScriptOrStyle = false;
    },
    ontext: (chunk) => {
      if (!inScriptOrStyle) text += chunk;
    },
  });
  parser.end(html);
  return text;
}

/** Plain-text version for previews, share sheets and meta descriptions. */
export function richTextToPlainText(
  value: string | null | undefined,
  maxLength?: number,
): string {
  if (!value) return "";

  // Insert whitespace at block boundaries so adjacent blocks do not run together.
  const spaced = toRichTextHtml(value).replace(BLOCK_BOUNDARY_PATTERN, " ");

  const text = htmlToText(spaced).replace(/\s+/g, " ").trim();

  if (maxLength === undefined || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

/** True when the editor output contains no visible content (e.g. a single empty paragraph). */
export function isRichTextEmpty(value: string | null | undefined): boolean {
  return richTextToPlainText(value).length === 0;
}
