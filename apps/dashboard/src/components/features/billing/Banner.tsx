import type { ReactNode } from "react";
import { cn } from "@ordexe/ui/lib/utils";

const TONES = {
  warning: {
    card: "border-warning/30 bg-warning/8",
    icon: "bg-warning/15 text-warning",
    // The main button takes the tone's colour, not the app's blue.
    button:
      "[&_[data-variant=default]]:bg-warning [&_[data-variant=default]]:text-white [&_[data-variant=default]]:hover:bg-warning/85",
  },
  danger: {
    card: "border-destructive/30 bg-destructive/6",
    icon: "bg-destructive/12 text-destructive",
    button:
      "[&_[data-variant=default]]:bg-destructive [&_[data-variant=default]]:text-white [&_[data-variant=default]]:hover:bg-destructive/85",
  },
} as const;

interface BannerProps {
  tone: keyof typeof TONES;
  icon: ReactNode;
  title: ReactNode;
  /** The explanation; paragraphs and lists keep the muted text colour. */
  children?: ReactNode;
  /** Buttons: beside the text from sm up, below it on a phone. */
  actions?: ReactNode;
  className?: string;
}

/**
 * A notice across the top of a store's pages: a tinted card with the tone in
 * its icon and edge, the words in the normal text colours, and the actions
 * on the right.
 */
export function Banner({ tone, icon, title, children, actions, className }: BannerProps) {
  const t = TONES[tone];
  return (
    <div
      role="alert"
      className={cn(
        "mb-5 flex w-full flex-col gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between print:hidden",
        t.card,
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4",
            t.icon,
          )}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug text-foreground">{title}</p>
          {children && (
            <div className="text-[13px] leading-snug text-muted-foreground">
              {children}
            </div>
          )}
        </div>
      </div>
      {actions && (
        <div className={cn("flex shrink-0 flex-wrap items-center gap-2 pl-11 sm:pl-0 [&_[data-slot=button]]:h-8 [&_[data-variant=outline]]:bg-background",
            t.button,
          )}>
          {actions}
        </div>
      )}
    </div>
  );
}
