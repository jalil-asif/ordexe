"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PlusIcon,
  Trash2Icon,
  ArrowUpIcon,
  ArrowDownIcon,
  LinkIcon,
  NavigationIcon,
  LockIcon,
} from "lucide-react";
import {
  getStoreMenus,
  createStoreMenu,
  updateStoreMenu,
  deleteStoreMenu,
  reorderStoreMenus,
} from "@/services/storefront.service";

interface MenuManagerProps {
  storeId: string;
}

export function MenuManager({ storeId }: MenuManagerProps) {
  const queryClient = useQueryClient();
  const [newLabel, setNewLabel] = useState("");
  const [newLink, setNewLink] = useState("");

  const { data: menus = [], isLoading } = useQuery({
    queryKey: ["store-menus", storeId],
    queryFn: () => getStoreMenus(storeId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createStoreMenu(storeId, {
        label: newLabel.trim(),
        link: newLink.trim() || "#",
      }),
    onSuccess: () => {
      toast.success("Navigation menu added!");
      setNewLabel("");
      setNewLink("");
      queryClient.invalidateQueries({ queryKey: ["store-menus", storeId] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to add navigation link");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      menuId,
      label,
      link,
    }: {
      menuId: string;
      label?: string;
      link?: string;
    }) => updateStoreMenu(storeId, menuId, { label, link }),
    onSuccess: () => {
      toast.success("Menu link updated");
      queryClient.invalidateQueries({ queryKey: ["store-menus", storeId] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update menu link");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (menuId: string) => deleteStoreMenu(storeId, menuId),
    onSuccess: () => {
      toast.success("Menu link deleted");
      queryClient.invalidateQueries({ queryKey: ["store-menus", storeId] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete menu link");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) =>
      reorderStoreMenus(storeId, orderedIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["store-menus", storeId] });
    },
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
    createMutation.mutate();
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
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="flex items-center gap-1 shrink-0">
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
                          idx === menus.length - 1 || reorderMutation.isPending
                        }
                        onClick={() => handleMove(idx, "DOWN")}
                        title="Move down"
                      >
                        <ArrowDownIcon className="size-3.5" />
                      </Button>
                    </div>

                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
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
                          className="font-medium text-sm max-w-45"
                        />
                        {menu.isSystem ? (
                          <Badge
                            variant="secondary"
                            className="text-[10px] uppercase font-mono tracking-wider flex items-center gap-1 shrink-0"
                          >
                            <LockIcon className="size-2.5" /> System
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[10px] uppercase font-mono tracking-wider shrink-0"
                          >
                            Custom
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end flex-1">
                    <div className="flex items-center gap-2 flex-1 sm:max-w-xs">
                      <LinkIcon className="size-3.5 text-muted-foreground shrink-0" />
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
                        className="text-xs font-mono bg-subtle/40"
                        placeholder="https://... or #anchor"
                      />
                    </div>

                    {!menu.isSystem && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive shrink-0"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(menu.id)}
                        title="Delete menu item"
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    )}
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
              <div className="grid gap-4 sm:grid-cols-2 items-end">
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
                    placeholder="e.g. WhatsApp Support"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="menu-url"
                    className="text-xs font-semibold text-foreground"
                  >
                    Destination URL / Anchor
                  </Label>
                  <Input
                    id="menu-url"
                    value={newLink}
                    onChange={(e) => setNewLink(e.target.value)}
                    placeholder="e.g. https://wa.me/880... or #faq"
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
