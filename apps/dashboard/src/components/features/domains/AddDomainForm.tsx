"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ordexe/ui/components/field";
import { useAddStoreDomain } from "@/hooks/use-domains";
import { usePlanLimitHandler } from "@/hooks/use-plan-limit-handler";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";
import {
  domainFormSchema,
  type DomainFormInput,
  type DomainFormValues,
} from "@/schemas/domain.schema";

export function AddDomainForm({ storePublicId }: { storePublicId: string }) {
  const addDomain = useAddStoreDomain(storePublicId);
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DomainFormInput, unknown, DomainFormValues>({
    resolver: zodResolver(domainFormSchema),
    defaultValues: { hostname: "" },
  });

  const onSubmit = ({ hostname }: DomainFormValues) =>
    addDomain.mutate(hostname, {
      onSuccess: (domain) =>
        toast.success(`${domain.hostname} added`, {
          description:
            domain.status === "active"
              ? "Your domain is connected."
              : "Now add the DNS record shown below.",
        }),
      onError: (error) => {
        if (handlePlanLimit(error)) return;
        toast.error(error.message || "Could not add the domain", {
          description: formatApiErrorDetails(error),
        });
      },
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field data-invalid={Boolean(errors.hostname)}>
        <FieldLabel htmlFor="hostname">Your domain</FieldLabel>
        <FieldContent>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="hostname"
              placeholder="www.yourshop.com"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(errors.hostname)}
              {...register("hostname")}
            />
            <Button type="submit" disabled={addDomain.isPending} className="shrink-0">
              {addDomain.isPending && <Loader2 className="animate-spin" />}
              Connect domain
            </Button>
          </div>
          <FieldDescription>
            We recommend a www address (www.yourshop.com). A root domain
            (yourshop.com) only works if your DNS provider supports CNAME
            flattening or ALIAS records; otherwise redirect it to www at your
            registrar.
          </FieldDescription>
        </FieldContent>
        <FieldError errors={[errors.hostname]} />
      </Field>
    </form>
  );
}
