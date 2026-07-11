"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PlusIcon,
  Trash2Icon,
  ArrowUpIcon,
  ArrowDownIcon,
  LayoutGridIcon,
  ListIcon,
  SparklesIcon,
} from "lucide-react";
import { getCategories } from "@/services/category.service";
import {
  getStorefrontSections,
  createStorefrontSection,
  updateStorefrontSection,
  deleteStorefrontSection,
  reorderStorefrontSections,
} from "@/services/storefront.service";
import type { StorefrontSectionLayout } from "@/types/storefront";

interface StorefrontManagerProps {
  storeId: string;
}

export function StorefrontManager({ storeId }: StorefrontManagerProps) {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedLayout, setSelectedLayout] =
    useState<StorefrontSectionLayout>("GRID");
  const [featureProductsOnly, setFeatureProductsOnly] =
    useState<boolean>(false);

  const [isAdding, setIsAdding] = useState<boolean>(false);

  const { data: sections = [], isLoading: loadingSections } = useQuery({
    queryKey: ["storefront-sections", storeId],
    queryFn: () => getStorefrontSections(storeId),
  });

  const { data: categories = [], isLoading: loadingCategories } = useQuery({
    queryKey: ["categories", storeId],
    queryFn: () => getCategories(storeId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createStorefrontSection(storeId, {
        categoryId: selectedCategory,
        layout: selectedLayout,
        featureProducts: featureProductsOnly,
      }),
    onSuccess: () => {
      toast.success("Section added to storefront");
      setSelectedCategory("");
      setIsAdding(false);
      queryClient.invalidateQueries({
        queryKey: ["storefront-sections", storeId],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to add section");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      sectionId,
      layout,
      featureProducts,
    }: {
      sectionId: string;
      layout?: StorefrontSectionLayout;
      featureProducts?: boolean;
    }) =>
      updateStorefrontSection(storeId, sectionId, { layout, featureProducts }),
    onSuccess: () => {
      toast.success("Section updated");
      queryClient.invalidateQueries({
        queryKey: ["storefront-sections", storeId],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update section");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (sectionId: string) =>
      deleteStorefrontSection(storeId, sectionId),
    onSuccess: () => {
      toast.success("Section removed");
      queryClient.invalidateQueries({
        queryKey: ["storefront-sections", storeId],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to remove section");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) =>
      reorderStorefrontSections(storeId, orderedIds),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["storefront-sections", storeId],
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to reorder sections");
    },
  });

  const handleMove = (index: number, direction: "UP" | "DOWN") => {
    const targetIndex = direction === "UP" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const newSections = [...sections];
    const [movedItem] = newSections.splice(index, 1);
    newSections.splice(targetIndex, 0, movedItem);

    const orderedIds = newSections.map((s) => s.id);
    reorderMutation.mutate(orderedIds);
  };

  const availableCategories = categories.filter(
    (cat) => !sections.some((sec) => sec.categoryId === cat.id),
  );

  return (
    <div className="space-y-6">
      {/* Top Add Action Button */}
      {!isAdding ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsAdding(true)}
          className="w-full border-dashed gap-1.5 cursor-pointer"
        >
          <PlusIcon className="size-4" />
          <span>Add storefront section</span>
        </Button>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                <SparklesIcon className="size-4 text-primary" />
                <span>New Storefront Section</span>
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Select category and layout (LIST vs GRID) for your landing page.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </Button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="category-select"
                className="text-xs font-semibold text-foreground"
              >
                Product Category
              </Label>
              <Select
                value={selectedCategory}
                onValueChange={setSelectedCategory}
                disabled={loadingCategories || availableCategories.length === 0}
              >
                <SelectTrigger id="category-select" className="w-full">
                  <SelectValue
                    placeholder={
                      loadingCategories
                        ? "Loading categories..."
                        : availableCategories.length === 0
                          ? "All categories added"
                          : "Select product category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-foreground">
                Layout Style
              </Label>
              <div className="grid grid-cols-2 p-1 bg-subtle rounded-lg gap-1">
                <button
                  type="button"
                  onClick={() => setSelectedLayout("LIST")}
                  className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                    selectedLayout === "LIST"
                      ? "bg-background text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <ListIcon className="size-4" />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLayout("GRID")}
                  className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                    selectedLayout === "GRID"
                      ? "bg-background text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <LayoutGridIcon className="size-4" />
                  <span>Grid</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex items-center space-x-2">
                <Switch
                  id="feature-only"
                  checked={featureProductsOnly}
                  onCheckedChange={setFeatureProductsOnly}
                />
                <Label
                  htmlFor="feature-only"
                  className="text-sm font-medium cursor-pointer"
                >
                  Feature up to 4 products only
                </Label>
              </div>
              <Button
                type="button"
                onClick={() => createMutation.mutate()}
                disabled={!selectedCategory || createMutation.isPending}
              >
                Add section
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Sections List */}
      {loadingSections ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      ) : sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground space-y-2 bg-card">
          <p className="font-semibold text-foreground">No sections added yet</p>
          <p className="text-xs">
            Click Add storefront section above to showcase categories on your
            storefront.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section, idx) => (
            <div
              key={section.id}
              className="rounded-2xl border border-border bg-card shadow-2xs overflow-hidden"
            >
              {/* Drag Indicator Top Bar */}
              <div className="bg-subtle/50 py-2 px-4 flex items-center justify-between text-muted-foreground border-b border-border">
                <span className="text-xs font-mono font-semibold">
                  Order #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={idx === 0 || reorderMutation.isPending}
                    onClick={() => handleMove(idx, "UP")}
                    title="Move up"
                  >
                    <ArrowUpIcon className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={
                      idx === sections.length - 1 || reorderMutation.isPending
                    }
                    onClick={() => handleMove(idx, "DOWN")}
                    title="Move down"
                  >
                    <ArrowDownIcon className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-foreground">
                    Product Category
                  </Label>
                  <div className="h-10 rounded-md border bg-subtle/30 px-3 flex items-center justify-between font-medium text-foreground text-sm">
                    <span>{section.category?.name || "Category Section"}</span>
                    <span className="text-xs text-muted-foreground">
                      Active
                    </span>
                  </div>
                </div>

                {/* Layout Toggle: List vs Grid */}
                <div className="grid grid-cols-2 p-1 bg-subtle rounded-lg gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateMutation.mutate({
                        sectionId: section.id,
                        layout: "LIST",
                      })
                    }
                    className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                      section.layout === "LIST"
                        ? "bg-background text-foreground shadow-xs font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <ListIcon className="size-4" />
                    <span>List</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateMutation.mutate({
                        sectionId: section.id,
                        layout: "GRID",
                      })
                    }
                    className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                      section.layout === "GRID"
                        ? "bg-background text-foreground shadow-xs font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LayoutGridIcon className="size-4" />
                    <span>Grid</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id={`feature-${section.id}`}
                      checked={section.featureProducts}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({
                          sectionId: section.id,
                          featureProducts: checked,
                        })
                      }
                    />
                    <Label
                      htmlFor={`feature-${section.id}`}
                      className="text-sm font-medium cursor-pointer"
                    >
                      Feature up to 4 products
                    </Label>
                  </div>

                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => deleteMutation.mutate(section.id)}
                    disabled={deleteMutation.isPending}
                    title="Delete section"
                  >
                    <Trash2Icon className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
