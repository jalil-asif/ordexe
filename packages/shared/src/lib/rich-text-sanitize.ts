import sanitizeHtml from "sanitize-html";
import { toRichTextHtml } from "./rich-text";

// What the rich text editor can produce; the API stores descriptions as sent,
// so this is the only thing between a stored script and the shopper's page.
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "a",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "blockquote",
  "hr",
];

const ALLOWED_ATTRIBUTES = ["href", "target", "rel"];

/**
 * Strips every tag and attribute that the editor cannot produce. Safe to render as HTML.
 * Server only: keep it out of client components so the browser does not download it.
 */
export function sanitizeRichText(value: string | null | undefined): string {
  if (!value) return "";
  return sanitizeHtml(toRichTextHtml(value), {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: { "*": ALLOWED_ATTRIBUTES },
  });
}
