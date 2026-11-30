"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Badge } from "@ordexe/ui/components/badge";
import { useTags } from "@/hooks/use-tags";
import {
  MAX_TAGS,
  MAX_TAG_LENGTH,
  tagKey,
  type TagType,
} from "@ordexe/shared/types/tag";

interface TagInputProps {
  storePublicId: string;
  type: TagType;
  /** Labels; ones the store lacks become tags when the form saves. */
  value: string[];
  onChange: (labels: string[]) => void;
}

/** Lists the store's tags of `type` on click, searches them as you type, or adds a new one. */
export function TagInput({ storePublicId, type, value, onChange }: TagInputProps) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const { tags, isLoading, onScroll } = useTags(storePublicId, type, input, open);

  const keys = value.map(tagKey);
  const key = tagKey(input);
  const options = tags.filter((tag) => !keys.includes(tag.key));
  const canCreate = key !== "" && !keys.includes(key) && !tags.some((tag) => tag.key === key);
  const isFull = value.length >= MAX_TAGS;

  const add = (label: string) => {
    const clean = label.trim().replace(/\s+/g, " ");
    const key = tagKey(clean);
    if (!key || isFull || keys.includes(key)) return;
    // An existing tag keeps its own spelling.
    onChange([...value, tags.find((tag) => tag.key === key)?.label ?? clean]);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(input);
    }
    if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          placeholder={isFull ? `At most ${MAX_TAGS} tags` : "Search or add a tag..."}
          value={input}
          onChange={(e) => {
            // Commas separate tags, so a label has none.
            setInput(e.target.value.replace(/,/g, ""));
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          maxLength={MAX_TAG_LENGTH}
          disabled={isFull}
          role="combobox"
          aria-expanded={open && !isFull}
        />
        {open && !isFull && (
          <div
            role="listbox"
            className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-md"
            // A mousedown here would blur the input and close the list before the click.
            onMouseDown={(e) => e.preventDefault()}
            onScroll={onScroll}
          >
            {/* The tag is made when the form saves. */}
            {canCreate && (
              <button
                type="button"
                onClick={() => add(input)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm font-medium text-primary hover:bg-muted cursor-pointer"
              >
                <Plus className="size-3.5 shrink-0" />
                <span className="truncate">Create &quot;{input.trim()}&quot;</span>
              </button>
            )}
            {options.map((tag) => (
              <button
                key={tag.id}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => add(tag.label)}
                className="flex w-full rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-muted cursor-pointer"
              >
                <span className="truncate">{tag.label}</span>
              </button>
            ))}
            {isLoading ? (
              <p className="px-2.5 py-2 text-xs text-muted-foreground">Loading tags...</p>
            ) : (
              !canCreate &&
              options.length === 0 && (
                <p className="px-2.5 py-2 text-xs text-muted-foreground">
                  {input.trim() ? "No tags found" : "No tags yet. Type one to create it."}
                </p>
              )
            )}
          </div>
        )}
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {value.map((label) => (
            <Badge
              key={label}
              variant="secondary"
              className="gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-muted hover:bg-muted/80 text-foreground"
            >
              <span>{label}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((l) => l !== label))}
                className="text-muted-foreground hover:text-destructive cursor-pointer ml-0.5"
                aria-label={`Remove tag ${label}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
