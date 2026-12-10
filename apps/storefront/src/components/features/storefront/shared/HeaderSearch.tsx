"use client";

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

// The button sits in the header's top row and the box it opens under it. This
// holds the one open switch, and the words typed, that the two share.
const SearchContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
} | null>(null);

function useSearch() {
  const value = useContext(SearchContext);
  if (!value) throw new Error("SearchToggle and SearchForm must be inside HeaderSearch");
  return value;
}

export function HeaderSearch({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  return (
    <SearchContext.Provider value={{ open, setOpen, query, setQuery }}>
      {children}
    </SearchContext.Provider>
  );
}

export function SearchToggle() {
  const { open, setOpen } = useSearch();
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      aria-label={open ? "Close search" : "Search products"}
      aria-expanded={open}
      className="flex items-center p-2 rounded-md border border-border bg-card hover:bg-subtle transition-colors"
    >
      {open ? <XIcon className="size-4" /> : <SearchIcon className="size-4" />}
    </button>
  );
}

export function SearchForm({ brandColor }: { brandColor: string }) {
  const { open, setOpen, query, setQuery } = useSearch();
  const sp = useStorefrontPath();
  const router = useRouter();

  if (!open) return null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    router.push(sp(`/search?q=${encodeURIComponent(q)}`));
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className="max-w-4xl mx-auto px-4 pb-3 flex gap-2"
    >
      <input
        type="search"
        name="q"
        autoFocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products"
        aria-label="Search products"
        maxLength={100}
        className="flex-1 h-10 rounded-full border border-border bg-card px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Button
        type="submit"
        size="sm"
        className="h-10 rounded-full px-5"
        style={{ backgroundColor: brandColor, color: "#FFFFFF" }}
      >
        Search
      </Button>
    </form>
  );
}
