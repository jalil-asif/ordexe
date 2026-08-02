import { useFormContext } from "react-hook-form";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function CommunitiesCard() {
  const { control } = useFormContext();

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-6">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <span>Communities</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>These links will be displayed on your store</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Showcase your online community on your store
          </p>
        </div>
        <div className="space-y-5">
          <Field>
            <FieldLabel>WhatsApp</FieldLabel>
            <FieldContent>
              <Input
                placeholder="https://"
                {...control.register("settings.communities.whatsapp")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("settings.communities.whatsapp").error,
              ]}
            />
          </Field>

          <Field>
            <FieldLabel>Telegram</FieldLabel>
            <FieldContent>
              <Input
                placeholder="https://"
                {...control.register("settings.communities.telegram")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("settings.communities.telegram").error,
              ]}
            />
          </Field>

          <Field>
            <FieldLabel>Instagram</FieldLabel>
            <FieldContent>
              <Input
                placeholder="https://"
                {...control.register("settings.communities.instagram")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("settings.communities.instagram").error,
              ]}
            />
          </Field>

          <Field>
            <FieldLabel>Facebook</FieldLabel>
            <FieldContent>
              <Input
                placeholder="https://"
                {...control.register("settings.communities.facebook")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("settings.communities.facebook").error,
              ]}
            />
          </Field>
        </div>
      </CardContent>
    </Card>
  );
}
