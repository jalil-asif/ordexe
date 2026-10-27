"use client";

import { LayoutGridIcon, ListIcon } from "lucide-react";
import { Label } from "@ordexe/ui/components/label";
import { STOREFRONT_SECTION_LAYOUT, type StorefrontSectionLayout } from "@ordexe/shared/types/storefront";

const LAYOUT_OPTIONS = [
  { value: STOREFRONT_SECTION_LAYOUT.LIST, label: "List", Icon: ListIcon },
  { value: STOREFRONT_SECTION_LAYOUT.GRID, label: "Grid", Icon: LayoutGridIcon },
] as const;

interface LayoutStyleToggleProps {
  value: StorefrontSectionLayout;
  onChange: (layout: StorefrontSectionLayout) => void;
  disabled?: boolean;
}

export function LayoutStyleToggle({
  value,
  onChange,
  disabled,
}: LayoutStyleToggleProps) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold text-foreground">
        Layout Style
      </Label>
      <div className="grid grid-cols-2 p-1 bg-subtle rounded-lg gap-1">
        {LAYOUT_OPTIONS.map(({ value: option, label, Icon }) => (
          <button
            key={option}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option)}
            className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
              value === option
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
