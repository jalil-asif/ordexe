"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { StoreAppearance } from "@/types/storefront";
import { DesignCard } from "../shared/DesignCard";
import { AppearanceImageDropzone } from "./AppearanceImageDropzone";

const CURRENCIES = [
  { value: "BDT", label: "BDT (৳)" },
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "GBP", label: "GBP (£)" },
  { value: "INR", label: "INR (₹)" },
];

export function ProfileCard() {
  const { control, register, setValue } = useFormContext<StoreAppearance>();

  const currency = useWatch({ control, name: "currency" }) || "BDT";
  const profileImageUrl = useWatch({ control, name: "profileImage" });
  const storeLogoUrl = useWatch({ control, name: "storeLogo" });

  const activeAvatarUrl = profileImageUrl || storeLogoUrl;

  return (
    <DesignCard title="Profile" icon={<User className="size-4 text-primary" />}>
      <div className="space-y-5">
        <AppearanceImageDropzone
          label="Upload"
          description="Max 1MB."
          value={activeAvatarUrl}
          onChange={(url) => {
            setValue("profileImage", url, {
              shouldValidate: true,
              shouldDirty: true,
            });
            setValue("storeLogo", url, {
              shouldValidate: true,
              shouldDirty: true,
            });
          }}
          aspect="square"
        />

        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs font-semibold text-foreground">
            Store Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            {...register("name", { required: true })}
            placeholder="e.g. WaveMart"
            className="h-10 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="phone"
              className="text-xs font-semibold text-foreground"
            >
              WhatsApp Number
            </Label>
            <Input
              id="phone"
              {...register("phone")}
              placeholder="+8801700000000"
              className="h-10 font-mono text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="location"
              className="text-xs font-semibold text-foreground"
            >
              Store Location / City
            </Label>
            <Input
              id="location"
              {...register("location")}
              placeholder="Dhaka, Bangladesh"
              className="h-10 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="currency"
              className="text-xs font-semibold text-foreground"
            >
              Currency
            </Label>
            <Select
              value={currency}
              onValueChange={(val) =>
                setValue("currency", val, { shouldDirty: true })
              }
            >
              <SelectTrigger id="currency" className="w-full h-10 text-sm">
                <SelectValue placeholder="BDT" />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
            placeholder="online shopping on phone buy sell business digital web banner application money advertising..."
            className="min-h-24 text-sm resize-y"
          />
        </div>
      </div>
    </DesignCard>
  );
}
