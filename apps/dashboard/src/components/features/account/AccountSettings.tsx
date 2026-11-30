"use client";

import { useEffect } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { PhoneInput } from "@ordexe/ui/components/phone-input";
import { phoneProblem } from "@ordexe/shared/lib/phone";
import { toast } from "sonner";
import { Loader2, SaveIcon, Shield, ArrowLeftIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@ordexe/ui/components/avatar";
import { Badge } from "@ordexe/ui/components/badge";
import { useUser, useUpdateUser } from "@/hooks/use-user";
import type { UpdateUserPayload } from "@/types/user";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { useRouter } from "next/navigation";
import { SessionsCard } from "./SessionsCard";

interface AccountFormValues {
  name: string;
  phone: string;
}

export function AccountSettings() {
  const { user, isLoading } = useUser();
  const router = useRouter();
  const form = useForm<AccountFormValues>({
    defaultValues: {
      name: "",
      phone: "",
    },
  });
  const {
    handleSubmit,
    reset,
    register,
    control,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || "",
        phone: user.phone || "",
      });
    }
  }, [user, reset]);

  const updateMutation = useUpdateUser({
    onSuccess: () => toast.success("Account profile updated successfully!"),
    onError: (err) => toast.error(err.message || "Failed to update profile"),
  });

  const onSubmit = (data: AccountFormValues) => {
    const payload: UpdateUserPayload = {
      name: data.name.trim(),
      phone: data.phone || null,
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

  if (!user) return null;

  const initials = user.name
    ? user.name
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
                    src={user.avatarUrl ?? undefined}
                    alt={user.name}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-xl">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-0.5">
                  <p className="font-semibold text-foreground">
                    {user.name}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground">
                      {user.email}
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
                  <Input id="email" value={user.email} disabled />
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
                  <Controller
                    control={control}
                    name="phone"
                    rules={{
                      validate: (phone) =>
                        !phone || (phoneProblem(phone) ?? true),
                    }}
                    render={({ field }) => (
                      <PhoneInput
                        id="phone"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        aria-invalid={Boolean(errors.phone)}
                      />
                    )}
                  />
                  {errors.phone && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.phone.message}
                    </p>
                  )}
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

      <SessionsCard />
    </div>
  );
}
