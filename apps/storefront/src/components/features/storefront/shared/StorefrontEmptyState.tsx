import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface StorefrontEmptyStateProps {
  icon: string;
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}

export function StorefrontEmptyState({
  icon,
  title,
  description,
  backHref,
  backLabel = "Back to store",
}: StorefrontEmptyStateProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 w-full text-center space-y-3">
      <div className="h-16 w-16 rounded-full bg-subtle flex items-center justify-center text-2xl mx-auto">
        {icon}
      </div>
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      <p className="text-xs text-muted-foreground max-w-sm mx-auto">
        {description}
      </p>
      {backHref && (
        <div className="pt-2">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors"
          >
            <ChevronLeft className="size-4" />
            {backLabel}
          </Link>
        </div>
      )}
    </div>
  );
}
