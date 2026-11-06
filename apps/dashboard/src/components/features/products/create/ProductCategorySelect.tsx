"use client";

import React, { useState } from "react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Button } from "@ordexe/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import { Badge } from "@ordexe/ui/components/badge";
import { useCategories, useCreateCategory } from "@/hooks/use-categories";
import { Plus, Loader2, Check, ChevronsUpDown, X } from "lucide-react";
import { toast } from "sonner";

interface ProductCategorySelectProps {
  storePublicId: string;
  value?: number | number[];
  onValueChange?: (value: number | undefined) => void;
  onValuesChange?: (values: number[]) => void;
  error?: string;
}

export function ProductCategorySelect({
  storePublicId,
  value = [],
  onValueChange,
  onValuesChange,
  error,
}: ProductCategorySelectProps) {
  const { categories, isLoading: isCategoriesLoading } = useCategories(storePublicId);
  const { mutate: createCategory, isPending: isCreatingCategory } =
    useCreateCategory();

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [open, setOpen] = useState(false);

  const selectedIds = Array.isArray(value)
    ? value
    : typeof value === "number"
      ? [value]
      : [];

  const handleToggle = (categoryId: number) => {
    const nextIds = selectedIds.includes(categoryId)
      ? selectedIds.filter((id) => id !== categoryId)
      : [...selectedIds, categoryId];

    if (onValuesChange) {
      onValuesChange(nextIds);
    }
    if (onValueChange) {
      onValueChange(nextIds[0]);
    }
  };

  const handleRemoveBadge = (e: React.MouseEvent, categoryId: number) => {
    e.stopPropagation();
    handleToggle(categoryId);
  };

  const handleCreateCategory = () => {
    if (!newCategoryName.trim() || !storePublicId) return;

    createCategory(
      {
        storePublicId,
        payload: { name: newCategoryName.trim() },
      },
      {
        onSuccess: (newCat) => {
          toast.success(`Category "${newCat.name}" created!`);
          const nextIds = [...selectedIds, newCat.id];
          if (onValuesChange) {
            onValuesChange(nextIds);
          }
          if (onValueChange) {
            onValueChange(nextIds[0]);
          }
          setNewCategoryName("");
          setIsAddingCategory(false);
        },
        onError: (err) => {
          toast.error(err.message || "Failed to create category");
        },
      }
    );
  };

  const selectedCategories = categories.filter((cat) =>
    selectedIds.includes(cat.id)
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label
          htmlFor="categoryId"
          className="text-xs font-semibold text-foreground"
        >
          Categories
        </Label>
        {storePublicId && !isAddingCategory && (
          <button
            type="button"
            onClick={() => setIsAddingCategory(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            <Plus className="size-3" />
            <span>New category</span>
          </button>
        )}
      </div>

      {isAddingCategory ? (
        <div className="flex items-center gap-2 p-3 rounded-xl border border-primary/40 bg-primary/5 animate-in fade-in-50">
          <Input
            placeholder="Category name (e.g. Bags)"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleCreateCategory();
              }
            }}
            className="h-8 text-xs bg-background"
            autoFocus
          />
          <Button
            type="button"
            size="sm"
            onClick={handleCreateCategory}
            disabled={isCreatingCategory || !newCategoryName.trim()}
            className="h-8 px-3 shrink-0 gap-1 text-xs"
          >
            {isCreatingCategory ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Check className="size-3" />
            )}
            <span>Add</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setIsAddingCategory(false);
              setNewCategoryName("");
            }}
            disabled={isCreatingCategory}
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              disabled={isCategoriesLoading}
              className="w-full min-h-9 h-auto py-1.5 px-3 justify-between font-normal text-xs text-left bg-background border-border hover:bg-background"
            >
              <div className="flex flex-wrap gap-1.5 items-center">
                {isCategoriesLoading ? (
                  <span className="text-muted-foreground italic">
                    Loading categories...
                  </span>
                ) : selectedCategories.length === 0 ? (
                  <span className="text-muted-foreground">
                    Select categories...
                  </span>
                ) : (
                  selectedCategories.map((cat) => (
                    <Badge
                      key={cat.id}
                      variant="secondary"
                      className="text-[11px] font-medium px-2 py-0.5 h-6 gap-1 border border-border bg-secondary/60 text-secondary-foreground hover:bg-secondary/80"
                    >
                      <span>{cat.name}</span>
                      <X
                        className="size-3 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                        onClick={(e) => handleRemoveBadge(e, cat.id)}
                      />
                    </Badge>
                  ))
                )}
              </div>
              <ChevronsUpDown className="size-4 shrink-0 opacity-50 ml-2" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] p-1.5 shadow-md rounded-xl border border-border bg-popover max-h-64 overflow-y-auto" align="start">
            {categories.length === 0 ? (
              <div className="p-3 text-center text-xs text-muted-foreground italic">
                No categories created yet.
              </div>
            ) : (
              <div className="space-y-1">
                {categories.map((cat) => {
                  const isChecked = selectedIds.includes(cat.id);
                  return (
                    <div
                      key={cat.id}
                      onClick={() => handleToggle(cat.id)}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        isChecked
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => handleToggle(cat.id)}
                        className="pointer-events-none size-4"
                      />
                      <span className="truncate flex-1">{cat.name}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </PopoverContent>
        </Popover>
      )}

      {error && (
        <p className="text-xs text-destructive font-medium">{error}</p>
      )}
    </div>
  );
}
