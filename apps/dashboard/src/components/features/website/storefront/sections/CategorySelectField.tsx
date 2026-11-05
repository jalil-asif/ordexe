"use client";

import { Label } from "@ordexe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ordexe/ui/components/select";
import { useCategories } from "@/hooks/use-categories";
import { useDesignStorePublicId } from "../../store-design-context";

interface CategorySelectFieldProps {
  value?: number | null;
  onChange: (categoryId: number) => void;
  disabled?: boolean;
  id?: string;
}

export function CategorySelectField({
  value,
  onChange,
  disabled,
  id,
}: CategorySelectFieldProps) {
  const storePublicId = useDesignStorePublicId();
  const { categories, isLoading } = useCategories(storePublicId);

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs font-semibold text-foreground">
        Product Category
      </Label>
      <Select
        value={value ? String(value) : ""}
        onValueChange={(next) => onChange(Number(next))}
        disabled={disabled || isLoading || categories.length === 0}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue
            placeholder={
              isLoading
                ? "Loading categories..."
                : categories.length === 0
                  ? "No category available"
                  : "Select product category"
            }
          />
        </SelectTrigger>
        <SelectContent>
          {categories.map((cat) => (
            <SelectItem key={cat.id} value={String(cat.id)}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
