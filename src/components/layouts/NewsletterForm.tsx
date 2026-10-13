"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function NewsletterForm() {
  const [email, setEmail] = React.useState("");
  const [isSubscribed, setIsSubscribed] = React.useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setIsSubscribed(true);
  };

  if (isSubscribed) {
    return (
      <div
        role="status"
        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600/15 px-4 py-2.5 text-sm font-medium text-emerald-400"
      >
        <Check className="h-4 w-4" />
        <span>You&apos;re subscribed. Thanks!</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <Input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-10 flex-1 rounded-lg bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 border-0 focus-visible:ring-2 focus-visible:ring-blue-500"
        />
        <Button
          type="submit"
          className="h-10 rounded-lg bg-[#0064e0] px-5 text-sm font-semibold text-white hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          Subscribe
        </Button>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-400">
        We&apos;ll send occasional product updates. Unsubscribe anytime. See
        our{" "}
        <Link
          href="/privacy"
          className="underline text-slate-300 hover:text-white"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
