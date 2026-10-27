import { useState } from "react";
import { useLocationSearch } from "@/hooks/use-locations";
import { type LocationResult } from "@/services/location.service";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import { Button } from "@ordexe/ui/components/button";
import { MapPin, Search, Loader2 } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

interface CityComboboxProps {
  value: string; // The city name
  onChange: (location: LocationResult | null) => void;
  error?: string;
}

export function CityCombobox({ value, onChange, error }: CityComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: locations, isLoading } = useLocationSearch(debouncedSearch);

  const displayValue = value ? value : "Search city...";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          size="lg"
          className={`w-full justify-between ${error ? "border-destructive focus-visible:ring-destructive" : ""} ${!value ? "text-foreground" : ""}`}
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <MapPin className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{displayValue}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-(--radix-popover-trigger-width) p-0"
        align="start"
      >
        <div className="flex items-center border-b border-border px-3">
          <Search className="mr-2 size-4 shrink-0 opacity-50" />
          <input
            className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Type a city name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {isLoading && (
            <Loader2 className="ml-2 size-4 shrink-0 animate-spin opacity-50" />
          )}
        </div>
        <div className="max-h-75 overflow-y-auto p-1">
          {debouncedSearch.length < 2 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Type at least 2 characters
            </div>
          )}
          {debouncedSearch.length >= 2 &&
            !isLoading &&
            (!locations || locations.length === 0) && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No cities found.
              </div>
            )}
          {locations?.map((loc, i) => (
            <div
              key={i}
              className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground"
              onClick={() => {
                onChange(loc);
                setOpen(false);
                setSearch("");
              }}
            >
              <div className="flex flex-col gap-1 w-full">
                <span className="font-medium">{loc.label}</span>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{loc.timezone}</span>
                  <span className="bg-muted px-1.5 py-0.5 rounded-md">
                    {loc.currencySymbol} {loc.currency}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
