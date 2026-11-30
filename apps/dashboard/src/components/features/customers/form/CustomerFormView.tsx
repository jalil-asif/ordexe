"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { PhoneInput } from "@ordexe/ui/components/phone-input";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ApiError } from "@ordexe/shared/lib/https";
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/use-customers";
import {
  customerFormSchema,
  type CustomerFormValues,
} from "@/schemas/customer.schema";
import type { Customer } from "@ordexe/shared/types/customer";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import { Label } from "@ordexe/ui/components/label";
import { Input } from "@ordexe/ui/components/input";
import { Textarea } from "@ordexe/ui/components/textarea";
import { Switch } from "@ordexe/ui/components/switch";
import { Button } from "@ordexe/ui/components/button";
import { ArrowLeft, Check } from "lucide-react";
import { TagInput } from "@/components/features/tags/TagInput";
import { TAG_TYPE } from "@ordexe/shared/types/tag";

interface CustomerFormViewProps {
  storePublicId: string;
  initialData?: Customer | null;
}

export function CustomerFormView({
  storePublicId,
  initialData,
}: CustomerFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const { mutate: createCustomer, isPending: isCreating } =
    useCreateCustomer(storePublicId);
  const { mutate: updateCustomer, isPending: isUpdating } = useUpdateCustomer(
    storePublicId,
    initialData?.publicId ?? "",
  );

  const isPending = isCreating || isUpdating;

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema) as Resolver<CustomerFormValues>,
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      tags: [],
      isWholesale: false,
      notes: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        tags: initialData.tags?.map((tag) => tag.label) ?? [],
        isWholesale: initialData.isWholesale ?? false,
        notes: initialData.notes || "",
      });
    }
  }, [initialData, reset]);

  const onSubmit = (data: CustomerFormValues) => {
    // Another customer has the phone: said on the field, not in a toast.
    const showError = (err: Error, fallback: string) => {
      if (err instanceof ApiError && err.fields?.phone) {
        setError("phone", { message: err.fields.phone });
        return;
      }
      toast.error(err.message || fallback);
    };

    const payload = {
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      tags: data.tags,
      isWholesale: data.isWholesale,
      notes: data.notes || undefined,
    };

    if (isEditing) {
      updateCustomer(payload, {
        onSuccess: () => {
          toast.success("Customer updated");
          router.push(`/admin/stores/${storePublicId}/customers/${initialData?.publicId}`);
        },
        onError: (err) => showError(err, "Failed to update customer"),
      });
    } else {
      createCustomer(payload, {
        onSuccess: () => {
          toast.success("Customer Created");
          router.push(`/admin/stores/${storePublicId}/customers`);
        },
        onError: (err) => showError(err, "Failed to create customer"),
      });
    }
  };

  const isWholesale = watch("isWholesale");
  const tags = watch("tags") ?? [];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            size="icon"
            aria-label="Back"
          >
            <ArrowLeft />
          </Button>
          <h1 className="text-xl font-semibold">
            {isEditing ? "Edit Customer" : "Create Customer"}
          </h1>
        </div>
        {/* Sits outside the form, so it names the form it submits. */}
        <Button
          type="submit"
          form="customer-form"
          disabled={isPending}
          className="gap-2"
          size="sm"
        >
          <Check className="size-4" />
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
      <form
        id="customer-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input {...register("name")} placeholder="John Doe" />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <PhoneInput
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-invalid={Boolean(errors.phone)}
                    />
                  )}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">
                    {errors.phone.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  {...register("email")}
                  type="email"
                  placeholder="john@example.com"
                />
                {errors.email && (
                  <p className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Wholesale Customer</Label>
                <p className="text-sm text-muted-foreground">
                  Mark this customer as eligible for wholesale pricing.
                </p>
              </div>
              <Switch
                checked={isWholesale}
                onCheckedChange={(val) =>
                  setValue("isWholesale", val, { shouldDirty: true })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Tags</Label>
              <TagInput
                storePublicId={storePublicId}
                type={TAG_TYPE.CUSTOMER}
                value={tags}
                onChange={(labels) =>
                  setValue("tags", labels, { shouldDirty: true })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Internal Notes</Label>
              <Textarea
                {...register("notes")}
                placeholder="Any specific notes about this customer..."
                className="resize-y"
              />
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
