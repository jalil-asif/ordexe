"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { cn } from "@ordexe/ui/lib/utils";

interface CopyButtonProps {
  value: string;
  /** Accessible name, e.g. "Copy account number". */
  label: string;
  className?: string;
}

export function CopyButton({ value, label, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      onClick={handleCopy}
      className={cn("text-muted-foreground hover:text-foreground", className)}
    >
      {copied ? (
        <CheckIcon className="size-4 text-emerald-600" />
      ) : (
        <CopyIcon className="size-4" />
      )}
    </Button>
  );
}
