"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { useAuthActions } from "@/hooks/use-auth";
import { logoutAll } from "@/services/auth.service";

/** Lets the user end every session, e.g. after using a shared computer. */
export function SessionsCard() {
  const router = useRouter();
  const { clearAuth } = useAuthActions();
  const [isPending, setIsPending] = useState(false);

  const handleLogoutAll = async () => {
    if (!confirm("Sign out of Ordexe on every device, including this one?")) return;
    setIsPending(true);
    try {
      await logoutAll();
      clearAuth();
      toast.success("Signed out of all devices");
      router.push("/signin");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out");
      setIsPending(false);
    }
  };

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground">Sessions</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Signed in somewhere you don&apos;t recognize? Sign out everywhere,
            then sign in again here.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleLogoutAll}
          disabled={isPending}
          className="shrink-0"
        >
          {isPending ? <Loader2 className="animate-spin" /> : <LogOut />}
          Sign out of all devices
        </Button>
      </CardContent>
    </Card>
  );
}
