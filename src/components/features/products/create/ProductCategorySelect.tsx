"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories, useCreateCategory } from "@/hooks/use-categories";
import { Plus, Loader2, Check } from "lucide-react";
import { toast } from "sonner";

interface ProductCategorySelectProps {
  storeId: string;
  value?: string;
  onValueChange: (value: string) => void;
  error?: string;
}

export function ProductCategorySelect({
  storeId,
  value = "",
  onValueChange,
  error,
}: ProductCategorySelectProps) {
  const { categories, isLoading: isCategoriesLoading } = useCategories(storeId);
  const { mutate: createCategory, isPending: isCreatingCategory } =
    useCreateCategory();

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const handleCreateCategory = () => {
    if (!newCategoryName.trim() || !storeId) return;

    createCategory(
      {
        storeId,
        payload: { name: newCategoryName.trim() },
      },
      {
        onSuccess: (newCat) => {
          toast.success(`Category "${newCat.name}" created!`);
          onValueChange(newCat.id);
          setNewCategoryName("");
          setIsAddingCategory(false);
        },
        onError: (err) => {
          toast.error(err.message || "Failed to create category");
        },
      }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label
          htmlFor="categoryId"
          className="text-xs font-semibold text-foreground"
        >
          Category
        </Label>
        {storeId && !isAddingCategory && (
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
        <Select
          key={`${value || "none"}-${categories.length}-${isCategoriesLoading}`}
          value={value || "none"}
          onValueChange={(val) => onValueChange(val === "none" ? "" : val)}
          disabled={isCategoriesLoading}
        >
          <SelectTrigger className="w-full">
            <SelectValue
              placeholder={
                isCategoriesLoading ? "Loading categories..." : "Select category"
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">
              <span className="text-muted-foreground italic">No category</span>
            </SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {error && (
        <p className="text-xs text-destructive font-medium">{error}</p>
      )}
    </div>
  );
}
