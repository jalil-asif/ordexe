import { useFormContext } from "react-hook-form";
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

export function RegionalSettingsCard() {
  const { register, getFieldState } = useFormContext();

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
            <FieldLabel>Country/Region</FieldLabel>
            <FieldContent>
              <NativeSelect
                id="country"
                {...register("settings.country")}
                className="w-full"
              >
                <NativeSelectOption value="" disabled>
                  Select a country
                </NativeSelectOption>
                <NativeSelectOption value="Bangladesh">
                  Bangladesh
                </NativeSelectOption>
                <NativeSelectOption value="India">India</NativeSelectOption>
                <NativeSelectOption value="Pakistan">
                  Pakistan
                </NativeSelectOption>
                <NativeSelectOption value="United States">
                  United States
                </NativeSelectOption>
                <NativeSelectOption value="United Kingdom">
                  United Kingdom
                </NativeSelectOption>
              </NativeSelect>
            </FieldContent>
            <FieldError errors={[getFieldState("settings.country").error]} />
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
                <NativeSelectOption value="BDT">BDT (৳)</NativeSelectOption>
                <NativeSelectOption value="INR">INR (₹)</NativeSelectOption>
                <NativeSelectOption value="PKR">PKR (Rs)</NativeSelectOption>
                <NativeSelectOption value="USD">USD ($)</NativeSelectOption>
                <NativeSelectOption value="GBP">GBP (£)</NativeSelectOption>
              </NativeSelect>
            </FieldContent>
            <FieldError errors={[getFieldState("currency").error]} />
          </Field>
        </div>
      </CardContent>
    </Card>
  );
}
