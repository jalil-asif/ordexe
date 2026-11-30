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
  /** The category's publicId. */
  value?: string | null;
  onChange: (categoryId: string) => void;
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
        value={value ?? ""}
        onValueChange={onChange}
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
            <SelectItem key={cat.id} value={cat.publicId}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
