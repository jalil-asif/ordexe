"use client";

import React from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

export function StorePortalNavbar() {
  return (
    <header className="w-full border-b border-border bg-card sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center space-x-2.5">
          <Image
            src="/images/logo/logo.svg"
            className="h-8 w-auto"
            width={40}
            height={40}
            alt="Ordexe Logo"
          />
          <span className="text-xl font-semibold tracking-tight text-foreground">
            Ordexe
          </span>
        </Link>
        <Badge
          variant="outline"
          className="hidden sm:inline-flex border-border text-muted-foreground ml-2"
        >
          Storefronts Portal
        </Badge>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
          asChild
        >
          <Link href="/signout">
            <span>Sign out</span>
            <LogOut className="size-3.5" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
