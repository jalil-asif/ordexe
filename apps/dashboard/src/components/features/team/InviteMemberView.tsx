"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import { RadioGroup, RadioGroupItem } from "@ordexe/ui/components/radio-group";
import { getInvitationUrl, useInviteMember, useStoreMemberRole, useStaffSeats } from "@/hooks/use-team";
import { usePlanLimitHandler, useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { STORE_ROLE, type StoreRole } from "@/types/team";

interface InviteMemberViewProps {
  storePublicId: string;
}

interface FormValues {
  email: string;
  role: StoreRole;
  message: string;
}

const ROLE_OPTIONS: {
  value: FormValues["role"];
  label: string;
  description: string;
}[] = [
  {
    value: STORE_ROLE.ADMIN,
    label: "Admin",
    description: "Full access except owner-only actions",
  },
  {
    value: STORE_ROLE.STAFF,
    label: "Staff",
    description: "Can manage day-to-day operations",
  },
  {
    value: STORE_ROLE.VIEWER,
    label: "Viewer",
    description: "Read-only access",
  },
];

export function InviteMemberView({ storePublicId }: InviteMemberViewProps) {
  const router = useRouter();
  const { mutateAsync: inviteMember, isPending } = useInviteMember(storePublicId);
  const { data: membership } = useStoreMemberRole(storePublicId);
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const seats = useStaffSeats(storePublicId);
  const showUpgrade = useUpgradePrompt(storePublicId);

  // Set while this page sends an invite, so the seat it takes doesn't count
  // as "opened with every seat taken" below.
  const [sending, setSending] = useState(false);

  // Opened by URL with every seat taken: back to the team, with the reason.
  useEffect(() => {
    if (!seats.full || sending) return;
    showUpgrade(
      "Plan limit reached",
      `Staff accounts: your plan allows ${seats.limit}. Upgrade your plan to add more.`,
    );
    router.replace(`/admin/stores/${storePublicId}/settings/team`);
  }, [seats.full, seats.limit, sending, showUpgrade, router, storePublicId]);
  // Only the owner can invite admins; the API enforces the same rule.
  const roleOptions = membership?.isOwner
    ? ROLE_OPTIONS
    : ROLE_OPTIONS.filter((option) => option.value !== STORE_ROLE.ADMIN);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { email: "", role: STORE_ROLE.STAFF, message: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setSending(true);
    try {
      const invite = await inviteMember({
        email: values.email,
        role: values.role,
        message: values.message.trim() || undefined,
      });
      const inviteUrl = getInvitationUrl(invite.publicId);
      // The email has the link; copying it helps when the email is slow or lost.
      toast.success("Invitation sent", {
        description: `We emailed ${invite.email} a link to join. It expires in 7 days.`,
        duration: 15000,
        action: {
          label: "Copy link",
          onClick: () => {
            navigator.clipboard
              .writeText(inviteUrl)
              .then(() => toast.success("Invite link copied"))
              .catch(() => toast.error("Could not copy the link"));
          },
        },
      });
      router.push(`/admin/stores/${storePublicId}/settings/team`);
    } catch (err) {
      setSending(false);
      if (handlePlanLimit(err)) return;
      toast.error(
        err instanceof Error ? err.message : "Failed to send invitation",
      );
    }
  };

  if (seats.full && !sending) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/admin/stores/${storePublicId}/settings/team`}>
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="text-xl font-semibold">Invite team member</h1>
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >
        <Card>
          <CardHeader>
            <CardTitle>Invitation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="colleague@company.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address",
                  },
                })}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="space-y-3 pt-1"
                  >
                    {roleOptions.map((option) => (
                      <div
                        key={option.value}
                        className="flex items-start gap-3"
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`role-${option.value}`}
                          className="cursor-pointer mt-0.5"
                        />
                        <div className="space-y-1">
                          <Label
                            htmlFor={`role-${option.value}`}
                            className="text-sm text-foreground/90 font-normal cursor-pointer"
                          >
                            {option.label}
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </RadioGroup>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message (optional)</Label>
              <Textarea
                id="message"
                rows={3}
                maxLength={500}
                placeholder="A note for the invitation email..."
                className="resize-y"
                {...register("message")}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link href={`/admin/stores/${storePublicId}/settings/team`}>
              Cancel
            </Link>
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Sending..." : "Send invitation"}
          </Button>
        </div>
      </form>
    </div>
  );
}
