import { cn } from "@ordexe/ui/lib/utils";

/** Marks a plan feature that is listed but not built yet. */
export function ComingSoonBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "ml-1.5 inline-flex items-center rounded-full border border-current/20 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide opacity-70 align-middle",
        className,
      )}
    >
      Soon
    </span>
  );
}
