"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PlusIcon,
  Trash2Icon,
  NavigationIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from "lucide-react";
import {
  useStoreMenus,
  useCreateStoreMenu,
  useUpdateStoreMenu,
  useDeleteStoreMenu,
  useReorderStoreMenus,
} from "@/hooks/use-website-design";

interface MenuManagerProps {
  storeId: string;
}

export function MenuManager({ storeId }: MenuManagerProps) {
  const [newLabel, setNewLabel] = useState("");
  const [newLink, setNewLink] = useState("");

  const { menus, isLoading } = useStoreMenus(storeId);

  const createMutation = useCreateStoreMenu(storeId, {
    onSuccess: () => {
      toast.success("Navigation menu added!");
      setNewLabel("");
      setNewLink("");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to add navigation link");
    },
  });

  const updateMutation = useUpdateStoreMenu(storeId, {
    onSuccess: () => {
      toast.success("Menu link updated");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update menu link");
    },
  });

  const deleteMutation = useDeleteStoreMenu(storeId, {
    onSuccess: () => {
      toast.success("Menu link deleted");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete menu link");
    },
  });

  const reorderMutation = useReorderStoreMenus(storeId, {
    onError: (err: Error) => {
      toast.error(err.message || "Failed to reorder menus");
    },
  });

  const handleMove = (index: number, direction: "UP" | "DOWN") => {
    const targetIndex = direction === "UP" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= menus.length) return;

    const newMenus = [...menus];
    const temp = newMenus[index];
    newMenus[index] = newMenus[targetIndex];
    newMenus[targetIndex] = temp;

    const orderedIds = newMenus.map((m) => m.id);
    reorderMutation.mutate(orderedIds);
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    createMutation.mutate({
      label: newLabel.trim(),
      link: newLink.trim() || "#",
    });
  };

  const [isAdding, setIsAdding] = useState<boolean>(false);

  return (
    <div className="space-y-6">
      {/* Navigation Links List */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <NavigationIcon className="size-4 text-primary" />
              <span>Navigation Menu</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage storefront header tabs and custom navigation links.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : menus.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-muted-foreground text-sm">
              No navigation links added yet. Click Add menu link below to create
              custom header links (WhatsApp Support, FAQ, #about).
            </div>
          ) : (
            <div className="divide-y divide-border">
              {menus.map((menu, idx) => (
                <div
                  key={menu.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-3 flex-1 min-w-0">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">
                        Label Name
                      </Label>
                      <Input
                        defaultValue={menu.label || menu.name || ""}
                        onBlur={(e) => {
                          const currentText = menu.label || menu.name || "";
                          if (
                            e.target.value !== currentText &&
                            e.target.value.trim() !== ""
                          ) {
                            updateMutation.mutate({
                              menuId: menu.id,
                              label: e.target.value.trim(),
                            });
                          }
                        }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">
                        Link
                      </Label>
                      <Input
                        defaultValue={menu.link || ""}
                        onBlur={(e) => {
                          const currentLink = menu.link || "";
                          if (
                            e.target.value !== currentLink &&
                            e.target.value.trim() !== ""
                          ) {
                            updateMutation.mutate({
                              menuId: menu.id,
                              link: e.target.value.trim(),
                            });
                          }
                        }}
                        className="font-mono text-xs bg-subtle/40"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1 justify-end shrink-0 self-end sm:self-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer"
                      disabled={idx === 0 || reorderMutation.isPending}
                      onClick={() => handleMove(idx, "UP")}
                      title="Move up"
                    >
                      <ArrowUpIcon className="size-4 text-muted-foreground" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer"
                      disabled={
                        idx === menus.length - 1 || reorderMutation.isPending
                      }
                      onClick={() => handleMove(idx, "DOWN")}
                      title="Move down"
                    >
                      <ArrowDownIcon className="size-4 text-muted-foreground" />
                    </Button>

                    {!menu.isSystem ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive shrink-0 cursor-pointer ml-1"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(menu.id)}
                        title="Delete menu item"
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Menu Section at Bottom of List */}
          {!isAdding ? (
            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAdding(true)}
                className="w-full border-dashed gap-1.5 cursor-pointer"
              >
                <PlusIcon className="size-4" />
                <span>Add menu link</span>
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmitNew}
              className="pt-4 border-t border-border space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  New Custom Link
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsAdding(false)}
                >
                  Cancel
                </Button>
              </div>
              <div className="flex flex-col gap-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="menu-label"
                    className="text-xs font-semibold text-foreground"
                  >
                    Label Name
                  </Label>
                  <Input
                    id="menu-label"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="menu-url"
                    className="text-xs font-semibold text-foreground"
                  >
                    Link
                  </Label>
                  <Input
                    id="menu-url"
                    value={newLink}
                    onChange={(e) => setNewLink(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-1">
                <Button
                  type="submit"
                  disabled={!newLabel.trim() || createMutation.isPending}
                >
                  <PlusIcon className="mr-1.5 size-4" />
                  Add link
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
