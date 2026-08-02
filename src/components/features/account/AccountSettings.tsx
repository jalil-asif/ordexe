"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, SaveIcon, Shield, ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useMerchant, useUpdateMerchant } from "@/hooks/use-merchant";
import type { UpdateMerchantPayload } from "@/types/user";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";

interface AccountFormValues {
  name: string;
  phone: string;
}

export function AccountSettings() {
  const { merchant, isLoading } = useMerchant();
  const router = useRouter();
  const form = useForm<AccountFormValues>({
    defaultValues: {
      name: "",
      phone: "",
    },
  });
  const { handleSubmit, reset, register } = form;

  useEffect(() => {
    if (merchant) {
      reset({
        name: merchant.name || "",
        phone: merchant.phone || "",
      });
    }
  }, [merchant, reset]);

  const updateMutation = useUpdateMerchant({
    onSuccess: () => toast.success("Account profile updated successfully!"),
    onError: (err) => toast.error(err.message || "Failed to update profile"),
  });

  const onSubmit = (data: AccountFormValues) => {
    const payload: UpdateMerchantPayload = {
      name: data.name.trim(),
      phone: data.phone.trim() || null,
    };
    updateMutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 py-6">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (!merchant) return null;

  const initials = merchant.name
    ? merchant.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ME";

  return (
    <div className="space-y-8 py-6">
      {/* Page Header */}
      <Button onClick={() => router.back()} variant="ghost">
        <ArrowLeftIcon />
        Back
      </Button>

      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Profile Card */}
          <Card>
            <CardContent>
              <div className="border-b border-border pb-4 mb-6">
                <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                  <span>Account</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Manage your personal profile and preferences.
                </p>
              </div>

              {/* Avatar + Name Preview */}
              <div className="flex items-center gap-4 mb-6">
                <Avatar className="size-16 rounded-full">
                  <AvatarImage
                    src={merchant.avatarUrl ?? undefined}
                    alt={merchant.name}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-xl">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-0.5">
                  <p className="font-semibold text-foreground">
                    {merchant.name}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground">
                      {merchant.email}
                    </p>
                    <Badge
                      variant="secondary"
                      className="text-xs px-1.5 py-0 h-5 font-medium"
                    >
                      <Shield className="size-3 mr-0.5" />
                      Google
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={merchant.email} disabled />
                  <p className="text-xs text-muted-foreground">
                    Linked to your Google account and cannot be changed.
                  </p>
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    {...register("name", { required: true })}
                    placeholder="Your full name"
                  />
                </div>

                {/* WhatsApp Number */}
                <div className="space-y-2">
                  <Label htmlFor="phone">WhatsApp Number</Label>
                  <Input
                    id="phone"
                    {...register("phone")}
                    placeholder="+8801700000000"
                  />
                  <p className="text-xs text-muted-foreground">
                    Used for order notifications and customer communication.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <SaveIcon className="mr-2 size-4" />
              )}
              Save Changes
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
