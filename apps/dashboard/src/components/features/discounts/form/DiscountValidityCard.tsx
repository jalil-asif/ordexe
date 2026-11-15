"use client";

import React from "react";
import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  FieldErrors,
} from "react-hook-form";
import { CalendarIcon, Clock } from "lucide-react";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import { Calendar } from "@ordexe/ui/components/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import type { DiscountFormValues } from "./DiscountFormView";
import moment from "moment";

interface DiscountValidityCardProps {
  register?: UseFormRegister<DiscountFormValues>;
  setValue: UseFormSetValue<DiscountFormValues>;
  watch: UseFormWatch<DiscountFormValues>;
  errors: FieldErrors<DiscountFormValues>;
}

interface DateTimePickerFieldProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
}

/** The local date and time, as the form keeps it (no time zone). */
export const formatLocalIso = (d: moment.MomentInput) =>
  moment(d).format("YYYY-MM-DDTHH:mm:ss");

function DateTimePickerField({
  value,
  onChange,
  placeholder,
  hasError,
}: DateTimePickerFieldProps) {
  const parsedDate = value ? moment(value) : undefined;
  const displayDate = parsedDate?.isValid() ? parsedDate : undefined;

  const timeString = displayDate ? displayDate.format("HH:mm:ss") : "12:00:00";

  const applyTimeToDate = (baseDate: moment.MomentInput, timeStr: string) => {
    const [hours, mins, secs = 0] = timeStr.split(":").map(Number);
    return moment(baseDate).set({
      hour: isNaN(hours) ? 12 : hours,
      minute: isNaN(mins) ? 0 : mins,
      second: isNaN(secs) ? 0 : secs,
      millisecond: 0,
    });
  };

  const handleDaySelect = (day: Date | undefined) => {
    if (day) {
      onChange(formatLocalIso(applyTimeToDate(day, timeString)));
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    if (newTime) {
      const baseDate = displayDate ?? moment();
      onChange(formatLocalIso(applyTimeToDate(baseDate, newTime)));
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={`w-full justify-start text-left font-normal h-10 px-3 max-w-sm cursor-pointer ${
            !displayDate ? "text-muted-foreground" : "text-foreground"
          } ${hasError ? "border-destructive focus-visible:ring-destructive" : ""}`}
        >
          <CalendarIcon className="mr-2.5 size-4 text-muted-foreground shrink-0" />
          {displayDate ? (
            <span>
              {displayDate.format("MMM D, YYYY")} at{" "}
              {displayDate.format("hh:mm:ss A")}
            </span>
          ) : (
            <span>{placeholder || "Pick date and time"}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 rounded-2xl border border-border shadow-md bg-card"
        align="start"
      >
        <Calendar
          mode="single"
          selected={displayDate?.toDate()}
          onSelect={handleDaySelect}
        />
        <div className="p-3 border-t border-border flex items-center justify-between gap-3 bg-muted/20 rounded-b-2xl">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium shrink-0">
            <Clock className="size-3.5" />
            <span>Time</span>
          </div>
          <Input
            type="time"
            step="1"
            value={timeString}
            onChange={handleTimeChange}
            className="w-auto min-w-37.5 sm:min-w-40 px-2.5 h-8 text-xs font-mono bg-background shrink-0"
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DiscountValidityCard({
  setValue,
  watch,
  errors,
}: DiscountValidityCardProps) {
  const watchHasEndDate = watch("hasEndDate");
  const watchStartDate = watch("startDate");
  const watchEndDate = watch("endDate");

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
      <h2 className="text-base font-semibold text-foreground tracking-tight">
        Active dates
      </h2>

      <div className="space-y-4 pt-1">
        {/* Start Date */}
        <div className="space-y-2">
          <Label
            htmlFor="disc-start-date"
            className="text-sm font-medium text-foreground"
          >
            Start date <span className="text-destructive">*</span>
          </Label>
          <DateTimePickerField
            value={watchStartDate}
            onChange={(val) =>
              setValue("startDate", val, { shouldValidate: true })
            }
            placeholder="Select start date and time"
            hasError={Boolean(errors.startDate)}
          />
          {errors.startDate && (
            <p className="text-xs text-destructive font-medium">
              {errors.startDate.message}
            </p>
          )}
        </div>

        {/* End Date Toggle & Field */}
        <div className="space-y-2.5 pt-2 border-t border-border/40">
          <div className="flex items-center gap-3">
            <Switch
              id="disc-has-end"
              checked={watchHasEndDate}
              onCheckedChange={(val) => setValue("hasEndDate", val)}
              className="cursor-pointer"
            />
            <Label
              htmlFor="disc-has-end"
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              Set end date
            </Label>
          </div>

          {watchHasEndDate && (
            <div className="pl-11 pt-1">
              <DateTimePickerField
                value={watchEndDate}
                onChange={(val) =>
                  setValue("endDate", val, { shouldValidate: true })
                }
                placeholder="Select end date and time"
                hasError={Boolean(errors.endDate)}
              />
              {errors.endDate && (
                <p className="text-xs text-destructive font-medium mt-2">
                  {errors.endDate.message}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
