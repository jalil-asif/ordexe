import type { PropsWithChildren, ReactNode } from "react";
import { cn } from "@ordexe/ui/lib/utils";

interface DesignCardProps extends PropsWithChildren {
  title?: ReactNode;
  description?: string;
  icon?: ReactNode;
  headerAction?: ReactNode;
  className?: string;
}

export function DesignCard({
  title,
  description,
  icon,
  headerAction,
  className,
  children,
}: DesignCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5",
        className,
      )}
    >
      {(title || headerAction) && (
        <div className="border-b border-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              {icon}
              <span>{title}</span>
            </h3>
            {description && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {description}
              </p>
            )}
          </div>
          {headerAction}
        </div>
      )}
      {children}
    </div>
  );
}
