"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@ordexe/ui/lib/utils";

/**
 * The description cut to three lines, with a toggle when it runs longer. The
 * text is rendered by the server and passed in, so only this toggle is client code.
 */
export function ProductDescription({ children }: { children: ReactNode }) {
  const textRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const text = textRef.current;
    if (text) setOverflows(text.scrollHeight > text.clientHeight + 1);
  }, [children]);

  return (
    <div className="flex items-end gap-3">
      <div
        ref={textRef}
        className={cn("min-w-0 flex-1", !expanded && "line-clamp-3")}
      >
        {children}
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
