"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { User } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import type { StoreAppearance } from "@ordexe/shared/types/storefront";
import { DesignCard } from "../shared/DesignCard";
import { AppearanceImageDropzone } from "./AppearanceImageDropzone";

export function ProfileCard() {
  const { control, register, setValue } = useFormContext<StoreAppearance>();

  const storeLogoUrl = useWatch({ control, name: "storeLogo" });

  const activeAvatarUrl = storeLogoUrl;

  return (
    <DesignCard title="Profile" icon={<User className="size-4 text-primary" />}>
      <div className="space-y-5">
        <AppearanceImageDropzone
          label="Upload"
          description="Max 1MB."
          value={activeAvatarUrl}
          onChange={(url: string) => {
            setValue("storeLogo", url, {
              shouldValidate: true,
              shouldDirty: true,
            });
          }}
          aspect="square"
        />

        <div className="space-y-1.5">
          <Label
            htmlFor="name"
            className="text-xs font-semibold text-foreground"
          >
            Store Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            {...register("name", { required: true })}
            className="h-10 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="description"
            className="text-xs font-semibold text-foreground"
          >
            Description
          </Label>
          <Textarea
            id="description"
            {...register("description")}
            className="min-h-24 text-sm resize-y"
          />
        </div>
      </div>
    </DesignCard>
  );
}
