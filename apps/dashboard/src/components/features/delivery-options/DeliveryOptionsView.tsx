"use client";

import React, { useState } from "react";
import { PlusIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";
import { DeliveryOptionsTable } from "./DeliveryOptionsTable";
import { DeliveryOptionDialog } from "./DeliveryOptionDialog";
import { useDeliveryOptions } from "@/hooks/use-delivery-options";
import type { DeliveryOption } from "@ordexe/shared/types/storefront";

interface DeliveryOptionsViewProps {
  storePublicId: string;
}

export function DeliveryOptionsView({ storePublicId }: DeliveryOptionsViewProps) {
  const {
    data: options = [],
    isLoading,
    isError,
  } = useDeliveryOptions(storePublicId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOption, setEditingOption] = useState<
    DeliveryOption | undefined
  >();

  const handleCreateNew = () => {
    setEditingOption(undefined);
    setDialogOpen(true);
  };

  const handleEdit = (option: DeliveryOption) => {
    setEditingOption(option);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Delivery options
          </h2>
        </div>
        <Can permission={Permission.DELIVERY_OPTIONS_CREATE}>
          <Button onClick={handleCreateNew} size="sm" className="gap-2 shrink-0">
            <PlusIcon className="size-4" />
            <span>New Option</span>
          </Button>
        </Can>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm rounded-lg">
            Failed to load delivery options. Please refresh the page.
          </div>
        ) : (
          <DeliveryOptionsTable
            storePublicId={storePublicId}
            options={options}
            isLoading={isLoading}
            onEdit={handleEdit}
          />
        )}
      </div>

      <DeliveryOptionDialog
        storePublicId={storePublicId}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialData={editingOption}
      />
    </div>
  );
}
