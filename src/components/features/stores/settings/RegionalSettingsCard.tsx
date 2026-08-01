import { Controller, useFormContext } from "react-hook-form";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
  FieldDescription,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function RegionalSettingsCard() {
  const { control } = useFormContext();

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
          <Controller
            control={control}
            name="settings.country"
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel>Country/Region</FieldLabel>
                <FieldContent>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value || undefined}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bangladesh">Bangladesh</SelectItem>
                      <SelectItem value="India">India</SelectItem>
                      <SelectItem value="Pakistan">Pakistan</SelectItem>
                      <SelectItem value="USA">United States</SelectItem>
                      <SelectItem value="UK">United Kingdom</SelectItem>
                    </SelectContent>
                  </Select>
                </FieldContent>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="settings.language"
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel>Language</FieldLabel>
                <FieldDescription>
                  Select the language for your store. This will change the
                  language of your store interface.
                </FieldDescription>
                <FieldContent>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value || "en"}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">Default</SelectItem>
                      <SelectItem value="bn">Bangla</SelectItem>
                    </SelectContent>
                  </Select>
                </FieldContent>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Field>
            <FieldLabel>Currency</FieldLabel>
            <FieldContent>
              <Input placeholder="BDT" {...control.register("currency")} />
            </FieldContent>
            <FieldError errors={[control.getFieldState("currency").error]} />
          </Field>
        </div>
      </CardContent>
    </Card>
  );
}
