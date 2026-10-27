import { useFormContext } from "react-hook-form";
import {
  Field,
  FieldLabel,
  FieldContent,
  FieldError,
} from "@ordexe/ui/components/field";
import { Input } from "@ordexe/ui/components/input";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@ordexe/ui/components/tooltip";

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
                {...control.register("meta.communities.whatsapp")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("meta.communities.whatsapp").error,
              ]}
            />
          </Field>

          <Field>
            <FieldLabel>Telegram</FieldLabel>
            <FieldContent>
              <Input
                placeholder="https://"
                {...control.register("meta.communities.telegram")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("meta.communities.telegram").error,
              ]}
            />
          </Field>

          <Field>
            <FieldLabel>Instagram</FieldLabel>
            <FieldContent>
              <Input
                placeholder="https://"
                {...control.register("meta.communities.instagram")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("meta.communities.instagram").error,
              ]}
            />
          </Field>

          <Field>
            <FieldLabel>Facebook</FieldLabel>
            <FieldContent>
              <Input
                placeholder="https://"
                {...control.register("meta.communities.facebook")}
              />
            </FieldContent>
            <FieldError
              errors={[
                control.getFieldState("meta.communities.facebook").error,
              ]}
            />
          </Field>
        </div>
      </CardContent>
    </Card>
  );
}
