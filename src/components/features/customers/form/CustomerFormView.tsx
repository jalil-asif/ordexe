"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/use-customers";
import {
  customerFormSchema,
  type CustomerFormValues,
} from "@/schemas/customer.schema";
import type { Customer } from "@/types/customer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check } from "lucide-react";

interface CustomerFormViewProps {
  storeId: string;
  initialData?: Customer | null;
}

export function CustomerFormView({
  storeId,
  initialData,
}: CustomerFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const { mutate: createCustomer, isPending: isCreating } =
    useCreateCustomer(storeId);
  const { mutate: updateCustomer, isPending: isUpdating } = useUpdateCustomer(
    storeId,
    initialData?.id || "",
  );

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema) as Resolver<CustomerFormValues>,
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      tags: [],
      isWholesale: false,
      storeCredit: 0,
      notes: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        tags: initialData.tags || [],
        isWholesale: initialData.isWholesale ?? false,
        storeCredit: initialData.storeCredit
          ? Number(initialData.storeCredit)
          : 0,
        notes: initialData.notes || "",
      });
    }
  }, [initialData, reset]);

  const onSubmit = (data: CustomerFormValues) => {
    const payload = {
      name: data.name,
      phone: data.phone || undefined,
      email: data.email || undefined,
      tags: data.tags,
      isWholesale: data.isWholesale,
      storeCredit: data.storeCredit,
      notes: data.notes || undefined,
    };

    if (isEditing) {
      updateCustomer(payload, {
        onSuccess: () => {
          toast.success("Customer Updated");
          router.push(`/admin/stores/${storeId}/customers`);
        },
        onError: (err) =>
          toast.error(err.message || "Failed to update customer"),
      });
    } else {
      createCustomer(payload, {
        onSuccess: () => {
          toast.success("Customer Created");
          router.push(`/admin/stores/${storeId}/customers`);
        },
        onError: (err) =>
          toast.error(err.message || "Failed to create customer"),
      });
    }
  };

  const isWholesale = watch("isWholesale");

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button onClick={() => router.back()} variant="ghost" size="icon">
            <ArrowLeft />
          </Button>
          <h1 className="text-xl font-semibold">
            {isEditing ? "Edit Customer" : "Create Customer"}
          </h1>
        </div>
        <Button type="submit" disabled={isPending} className="gap-2" size="sm">
          <Check className="size-4" />
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                <Label>Phone</Label>
                <Input {...register("phone")} placeholder="+123456789" />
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
              <Label>Store Credit</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                {...register("storeCredit")}
                placeholder="0.00"
              />
              {errors.storeCredit && (
                <p className="text-sm text-destructive">
                  {errors.storeCredit.message}
                </p>
              )}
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
