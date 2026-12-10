import { cn } from "../lib/utils";
import { sanitizeRichText } from "@ordexe/shared/lib/rich-text-sanitize";

interface RichTextContentProps {
  /** Stored rich text (HTML) or legacy plain text. */
  value: string;
  className?: string;
}

/** Renders stored rich text safely with typography styles. */
export function RichTextContent({ value, className }: RichTextContentProps) {
  const html = sanitizeRichText(value);
  if (!html) return null;

  return (
    <div
      className={cn(
        "rich-text prose prose-sm max-w-none text-foreground/90 prose-headings:font-semibold prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
