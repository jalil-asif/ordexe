"use client";

import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import {
  useIsPlatformAdmin,
  usePendingPaymentRequestsCount,
} from "@/hooks/use-platform-payments";
import { Button } from "@ordexe/ui/components/button";
import Image from "next/image";

export function StorePortalNavbar() {
  const isPlatformAdmin = useIsPlatformAdmin();
  const { data: pendingCount } = usePendingPaymentRequestsCount();

  return (
    <header className="w-full border-b border-border bg-card sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center space-x-2.5">
        <Image
          src="/images/logo/logo.svg"
          className="h-8 w-auto"
          width={40}
          height={40}
          alt="Ordexe logo"
          loading="eager"
        />
        <span className="text-xl font-semibold tracking-tight text-foreground">
          Ordexe
        </span>
      </Link>

      <div className="flex items-center gap-3">
        {isPlatformAdmin && (
          <Button variant="ghost" size="sm" className="gap-1.5" asChild>
            <Link href="/admin/platform/payments">
              <ShieldCheck className="size-3.5" />
              <span>Payment reviews</span>
              {Boolean(pendingCount) && (
                <span className="ml-0.5 rounded-full bg-primary px-1.5 text-[10px] font-semibold leading-4 text-primary-foreground">
                  {pendingCount}
                </span>
              )}
            </Link>
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
          asChild
        >
          <Link href="/signout">
            <LogOut className="size-3.5" />
            <span>Sign out</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
