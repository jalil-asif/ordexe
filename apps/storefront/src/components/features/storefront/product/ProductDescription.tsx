"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { RichTextContent } from "@ordexe/ui/components/rich-text-content";
import { cn } from "@ordexe/ui/lib/utils";

/** The description cut to three lines, with a toggle when it runs longer. */
export function ProductDescription({ value }: { value: string }) {
  const textRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const text = textRef.current;
    if (text) setOverflows(text.scrollHeight > text.clientHeight + 1);
  }, [value]);

  return (
    <div className="flex items-end gap-3">
      <div
        ref={textRef}
        className={cn("min-w-0 flex-1", !expanded && "line-clamp-3")}
      >
        <RichTextContent
          value={value}
          className="text-muted-foreground prose-p:my-1 [&>:first-child]:mt-0"
        />
      </div>
      {(overflows || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-label={expanded ? "Show less" : "Show more"}
          className="shrink-0 rounded-md p-1 text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronDown
            className={cn("size-4 transition-transform", expanded && "rotate-180")}
          />
        </button>
      )}
    </div>
  );
}
