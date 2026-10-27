"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";

interface ProductShareButtonProps {
  title: string;
  text: string;
}

export function ProductShareButton({ title, text }: ProductShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareData = { title, text, url: window.location.href };

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareData)
    ) {
      try {
        await navigator.share(shareData);
      } catch {
        // Ignore share cancellation
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Fallback or ignore
      }
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleShare}
      className="size-9 shrink-0 text-muted-foreground hover:text-foreground cursor-pointer relative"
      title="Share product"
    >
      <Share2 className="size-4.5" />
      {copied && (
        <span className="absolute -bottom-8 right-0 bg-foreground text-background text-[10px] px-2 py-0.5 rounded shadow font-semibold whitespace-nowrap animate-in fade-in">
          Link copied!
        </span>
      )}
    </Button>
  );
}
