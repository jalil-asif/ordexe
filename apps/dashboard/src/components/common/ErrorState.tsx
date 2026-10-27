"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";

interface ErrorStateProps {
  title?: string;
  description?: string;
  /** Re-fetches and re-renders the failed segment (error.tsx `retry`). */
  onRetry: () => void;
  backHref: string;
  backLabel: string;
  /** Server errors carry a digest that matches the server log entry. */
  digest?: string;
}

/** Fallback for route error boundaries; same look as the 404 page. */
export function ErrorState({
  title = "Something went wrong",
  description = "This page couldn't be loaded. It may be a temporary problem; please try again.",
  onRetry,
  backHref,
  backLabel,
  digest,
}: ErrorStateProps) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center bg-background px-4 py-12 text-center">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center gap-6">
          <AlertTriangle className="h-10 w-10 text-muted-foreground stroke-[1.5]" />
          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <Button className="w-full" onClick={onRetry}>
              Try again
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href={backHref}>{backLabel}</Link>
            </Button>
          </div>
          {digest && (
            <p className="text-xs text-muted-foreground font-mono">
              Reference: {digest}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
