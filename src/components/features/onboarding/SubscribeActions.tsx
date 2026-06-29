"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function SubscribeActions() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = () => {
    setIsLoading(true);
    toast.success("Trial activated!", {
      description:
        "Welcome to Ordexe Meta Storefronts. Your ৳100 trial is now active.",
    });
    setTimeout(() => {
      router.push("/dashboard");
    }, 1200);
  };

  const handleSkip = () => {
    toast.info("Skipped for now", {
      description:
        "You can activate your ৳100 trial anytime from account settings.",
    });
    router.push("/admin/store");
  };

  return (
    <div className="space-y-3 pt-2">
      <Button
        size="lg"
        variant="default"
        onClick={handleSubscribe}
        disabled={isLoading}
        className="w-full h-12 gap-2.5 cursor-pointer font-semibold text-base"
      >
        <CreditCard className="size-5 shrink-0" />
        <span>Start for ৳100</span>
        <span className="line-through opacity-70 text-sm font-normal">
          ৳5,000/mo
        </span>
      </Button>

      <div className="text-center">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleSkip}
          className="text-muted-foreground hover:text-foreground cursor-pointer"
        >
          Skip for now
        </Button>
      </div>
    </div>
  );
}
