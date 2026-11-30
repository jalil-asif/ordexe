import { Controller, useFormContext } from "react-hook-form";
import { PhoneInput } from "@ordexe/ui/components/phone-input";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldDescription,
  FieldError,
} from "@ordexe/ui/components/field";
import { Input } from "@ordexe/ui/components/input";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { storeAddressParts } from "@ordexe/shared/lib/storefront-host";

export function GeneralSettingsCard() {
  const { control } = useFormContext();
  const address = storeAddressParts();

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-6">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <span>Store details</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Basic information about your store
          </p>
        </div>
        <div className="space-y-5">
          <Field>
            <FieldLabel>Store Name</FieldLabel>
            <FieldContent>
              <Input placeholder="My Store" {...control.register("name")} />
            </FieldContent>
            <FieldError errors={[control.getFieldState("name").error]} />
          </Field>

          <Field>
            <FieldLabel>Store Email</FieldLabel>
            <FieldContent>
              <Input
                placeholder="store@example.com"
                type="email"
                {...control.register("email")}
              />
            </FieldContent>
            <FieldError errors={[control.getFieldState("email").error]} />
          </Field>

          <Field>
            <FieldLabel>Phone</FieldLabel>
            {/* The error from fieldState: it re-renders when validation runs. */}
            <Controller
              control={control}
              name="phone"
              render={({ field, fieldState }) => (
                <>
                  <FieldContent>
                    <PhoneInput
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-invalid={fieldState.invalid}
                    />
                  </FieldContent>
                  <FieldError errors={[fieldState.error]} />
                </>
              )}
            />
          </Field>

          <Field>
            <FieldLabel>Store link</FieldLabel>
            <FieldContent>
              <div className="flex h-9 w-full min-w-0 rounded-4xl border border-input bg-input/30 transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 overflow-hidden">
                {address.prefix && (
                  <span className="flex items-center bg-muted/50 px-3 text-sm text-muted-foreground border-r border-input">
                    {address.prefix}
                  </span>
                )}
                <input
                  type="text"
                  placeholder="my-store"
                  className="flex-1 min-w-0 bg-transparent px-3 py-1 text-sm outline-none placeholder:text-muted-foreground"
                  {...control.register("slug")}
                />
                {address.suffix && (
                  <span className="flex items-center bg-muted/50 px-3 text-sm text-muted-foreground border-l border-input">
                    {address.suffix}
                  </span>
                )}
              </div>
            </FieldContent>
            <FieldDescription>
              Changing it changes your store address. Old links stop working.
            </FieldDescription>
            <FieldError errors={[control.getFieldState("slug").error]} />
          </Field>

          <Field>
            <FieldLabel>Category</FieldLabel>
            <FieldContent>
              <Input
                placeholder="e.g. Clothing"
                {...control.register("category")}
              />
            </FieldContent>
            <FieldError errors={[control.getFieldState("category").error]} />
          </Field>
        </div>
      </CardContent>
    </Card>
  );
}
