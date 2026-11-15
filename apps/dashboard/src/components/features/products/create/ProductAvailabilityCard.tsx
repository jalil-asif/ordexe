"use client";

import { useState } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { Calendar } from "lucide-react";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import { Input } from "@ordexe/ui/components/input";
import { formatForDatetimeLocal } from "@/lib/datetime";
import moment from "moment";

interface ProductAvailabilityCardProps {
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductAvailabilityCard({
  setValue,
  watch,
}: ProductAvailabilityCardProps) {
  const isVisible = watch("isVisible");
  const isSoldOut = watch("isSoldOut");
  const scheduledLaunchAt = watch("scheduledLaunchAt");

  const [showLaunchDate, setShowLaunchDate] = useState(false);
  // The edit form fills in the saved date after mount: open it then.
  if (scheduledLaunchAt && !showLaunchDate) setShowLaunchDate(true);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      <h2 className="text-base font-semibold text-foreground tracking-tight">
        Availability
      </h2>

      <div className="space-y-4">
        {/* Visibility Switch */}
        <div className="flex items-center space-x-3">
          <Switch
            id="isVisible"
            checked={isVisible}
            onCheckedChange={(checked) =>
              setValue("isVisible", checked, { shouldValidate: true })
            }
          />
          <Label
            htmlFor="isVisible"
            className="text-sm font-medium text-foreground cursor-pointer"
          >
            Visibility
          </Label>
        </div>

        {/* Mark as soldout Switch */}
        <div className="flex items-center space-x-3">
          <Switch
            id="isSoldOut"
            checked={isSoldOut}
            onCheckedChange={(checked) =>
              setValue("isSoldOut", checked, { shouldValidate: true })
            }
          />
          <Label
            htmlFor="isSoldOut"
            className="text-sm font-medium text-foreground cursor-pointer"
          >
            Mark as soldout
          </Label>
        </div>

        {/* Scheduled Launch */}
        <div className="pt-1">
          {!showLaunchDate ? (
            <button
              type="button"
              onClick={() => setShowLaunchDate(true)}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Set scheduled launch
            </button>
          ) : (
            <div className="space-y-2 pt-1 animate-in fade-in-50">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="scheduledLaunchAt"
                  className="text-xs font-semibold text-foreground flex items-center gap-1.5"
                >
                  <Calendar className="size-3.5 text-muted-foreground" />
                  <span>Launch date & time</span>
                </Label>
                <button
                  type="button"
                  onClick={() => {
                    setShowLaunchDate(false);
                    setValue("scheduledLaunchAt", null, {
                      shouldValidate: true,
                    });
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <Input
                id="scheduledLaunchAt"
                type="datetime-local"
                value={formatForDatetimeLocal(scheduledLaunchAt)}
                onChange={(e) =>
                  setValue(
                    "scheduledLaunchAt",
                    e.target.value ? moment(e.target.value).toISOString() : null,
                    { shouldValidate: true },
                  )
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
