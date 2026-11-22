"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import { useTags } from "@/hooks/use-tags";
import type { TagType } from "@ordexe/shared/types/tag";

interface TagFilterListProps {
  storePublicId: string;
  type: TagType;
  /** Tag ids, as the URL keeps them. */
  selected: string[];
  onChange: (ids: string[]) => void;
}

/** The store's tags of `type` as checkboxes, searchable and loaded 10 at a time. */
export function TagFilterList({ storePublicId, type, selected, onChange }: TagFilterListProps) {
  const [search, setSearch] = useState("");
  const { tags, isLoading, onScroll } = useTags(storePublicId, type, search);

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Search tags"
          className="pl-8 h-8 text-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="max-h-48 overflow-y-auto pr-1" onScroll={onScroll}>
        {tags.map((tag) => (
          <label
            key={tag.id}
            className="flex items-center gap-2.5 px-1.5 py-1.5 rounded-lg text-sm cursor-pointer hover:bg-muted select-none"
          >
            <Checkbox
              checked={selected.includes(String(tag.id))}
              onCheckedChange={() => toggle(String(tag.id))}
            />
            <span className="truncate">{tag.label}</span>
          </label>
        ))}
        {isLoading ? (
          <p className="px-1.5 py-2 text-xs text-muted-foreground">Loading tags...</p>
        ) : (
          tags.length === 0 && (
            <p className="px-1.5 py-2 text-xs text-muted-foreground">
              {search.trim() ? "No tags found" : "No tags yet"}
            </p>
          )
        )}
      </div>
    </div>
  );
}
