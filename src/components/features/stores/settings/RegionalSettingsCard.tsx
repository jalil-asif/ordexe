import { useFormContext, Controller } from "react-hook-form";
import { CityCombobox } from "../../onboarding/CityCombobox";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
  FieldDescription,
} from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Card, CardContent } from "@/components/ui/card";
import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const ALL_CURRENCIES = Intl.supportedValuesOf("currency").map((curr) => {
  try {
    const parts = new Intl.NumberFormat("en", {
      style: "currency",
      currency: curr,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0);
    const symbol = parts.find((p) => p.type === "currency")?.value || curr;
    return { value: curr, label: `${curr} (${symbol})` };
  } catch {
    return { value: curr, label: curr };
  }
});

export function RegionalSettingsCard() {
  const { register, getFieldState, control, setValue } = useFormContext();

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-6">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <span>Regional</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Settings specific to your region</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </h3>
        </div>
        <div className="space-y-5">
          <Field>
            <FieldLabel>City / Location</FieldLabel>
            <FieldContent>
              <Controller
                control={control}
                name="settings.city"
                render={({ field }) => (
                  <CityCombobox
                    value={field.value || ""}
                    onChange={(location) => {
                      if (location) {
                        field.onChange(location.city || location.label);
                        setValue("settings.timezone", location.timezone, {
                          shouldDirty: true,
                        });
                        setValue("settings.country", location.country, {
                          shouldDirty: true,
                        });
                        // Allow currency to update separately per user request, but seed it if they change city
                        setValue("currency", location.currency, {
                          shouldDirty: true,
                        });
                      } else {
                        field.onChange("");
                      }
                    }}
                    error={getFieldState("settings.city").error?.message}
                  />
                )}
              />
            </FieldContent>
            <FieldError errors={[getFieldState("settings.city").error]} />
          </Field>

          <Field>
            <FieldLabel>Language</FieldLabel>
            <FieldDescription>
              Select the language for your store. This will change the language
              of your store interface.
            </FieldDescription>
            <FieldContent>
              <NativeSelect
                id="language"
                {...register("settings.language")}
                className="w-full"
              >
                <NativeSelectOption value="en">
                  Default (English)
                </NativeSelectOption>
                <NativeSelectOption value="bn">Bangla</NativeSelectOption>
              </NativeSelect>
            </FieldContent>
            <FieldError errors={[getFieldState("settings.language").error]} />
          </Field>

          <Field>
            <FieldLabel>Currency</FieldLabel>
            <FieldContent>
              <NativeSelect
                id="currency"
                {...register("currency")}
                className="w-full"
              >
                {ALL_CURRENCIES.map((c) => (
                  <NativeSelectOption key={c.value} value={c.value}>
                    {c.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </FieldContent>
            <FieldError errors={[getFieldState("currency").error]} />
          </Field>
        </div>
      </CardContent>
    </Card>
  );
}
