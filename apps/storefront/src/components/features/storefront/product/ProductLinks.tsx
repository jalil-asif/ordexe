import { ExternalLink, Link as LinkIcon } from "lucide-react";
import { cn } from "@ordexe/ui/lib/utils";
import { linkEmbed, linkHost } from "@ordexe/shared/lib/link-preview";
import { safeHref } from "@ordexe/shared/lib/safe-url";
import type { ProductLink } from "@ordexe/shared/types/product";

/** The product's links: videos and maps show in place, the rest open in a new tab. */
export function ProductLinks({ links }: { links: ProductLink[] }) {
  return (
    <div className="space-y-3">
      {links.map((link, index) => {
        const embed = linkEmbed(link.url);
        if (embed) {
          return (
            <div
              key={index}
              className={cn(
                "w-full rounded-2xl overflow-hidden border border-border bg-black shadow-2xs",
                embed.portrait ? "aspect-9/16" : "aspect-video",
              )}
            >
              <iframe
                src={embed.src}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                title={link.title || linkHost(link.url)}
              />
            </div>
          );
        }
        return (
          <a
            key={index}
            href={safeHref(link.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-border px-4 py-3 text-sm font-medium text-foreground hover:bg-subtle/40 transition-colors"
          >
            <LinkIcon className="size-4 shrink-0 text-muted-foreground" />
            <span className="flex-1 truncate">
              {link.title || linkHost(link.url)}
            </span>
            <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
          </a>
        );
      })}
    </div>
  );
}
