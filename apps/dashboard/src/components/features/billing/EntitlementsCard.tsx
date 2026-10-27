import { Info } from "lucide-react";
import { Card, CardContent } from "@ordexe/ui/components/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@ordexe/ui/components/tooltip";
import { ComparisonValue } from "@/components/features/landing/ComparisonValue";
import { SUBSCRIPTION_FEATURES } from "@/data/subscription-plans";
import { groupFeaturesByCategory, isLimitConfig } from "@/lib/subscription";
import { cn } from "@ordexe/ui/lib/utils";
import type { FeatureUsage, StoreBilling } from "@/types/billing";
import type { SubscriptionFeature } from "@/types/subscription";

const FEATURE_GROUPS = groupFeaturesByCategory(SUBSCRIPTION_FEATURES);

interface EntitlementsCardProps {
  entitlements: StoreBilling["entitlements"];
  usage: StoreBilling["usage"];
}

/** What the current plan includes, with live usage for metered limits. */
export function EntitlementsCard({ entitlements, usage }: EntitlementsCardProps) {
  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-5">
          <h3 className="text-base font-semibold text-foreground">Plan usage</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Limits and features included in your current plan
          </p>
        </div>

        <TooltipProvider>
          <div className="space-y-6">
            {FEATURE_GROUPS.map(({ category, items }) => (
              <section key={category} className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {category}
                </h4>
                <ul className="space-y-3">
                  {items.map((feature) => (
                    <FeatureRow
                      key={feature.key}
                      feature={feature}
                      config={entitlements[feature.key]}
                      usage={usage[feature.key]}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}

interface FeatureRowProps {
  feature: SubscriptionFeature;
  config: StoreBilling["entitlements"][keyof StoreBilling["entitlements"]];
  usage: FeatureUsage | undefined;
}

function FeatureRow({ feature, config, usage }: FeatureRowProps) {
  const label = (
    <div className="flex items-center gap-1.5 min-w-0">
      <span className="text-sm text-foreground truncate">{feature.name}</span>
      {feature.description && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="size-3.5 shrink-0 text-muted-foreground/50 cursor-help" />
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-56 text-xs">
            {feature.description}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );

  if (feature.type === "toggle" || !config || !isLimitConfig(config)) {
    const enabled = Boolean(config && !isLimitConfig(config) && config.enabled);
    return (
      <li className="flex items-center justify-between gap-4">
        {label}
        <span className="w-5">
          <ComparisonValue value={enabled} />
        </span>
      </li>
    );
  }

  const limit = usage?.limit ?? null;
  const current = usage?.current;

  return (
    <li className="space-y-1.5">
      <div className="flex items-center justify-between gap-4">
        {label}
        <span className="text-sm font-medium tabular-nums shrink-0">
          {limit === null
            ? current !== undefined
              ? `${current} · Unlimited`
              : "Unlimited"
            : `${current ?? 0} / ${limit}`}
        </span>
      </div>
      {limit !== null && current !== undefined && (
        <UsageBar current={current} limit={limit} />
      )}
    </li>
  );
}

function UsageBar({ current, limit }: { current: number; limit: number }) {
  const percent = limit > 0 ? Math.min(100, (current / limit) * 100) : 100;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={current}
      className="h-1.5 w-full rounded-full bg-muted overflow-hidden"
    >
      <div
        className={cn(
          "h-full rounded-full transition-all",
          percent >= 100
            ? "bg-destructive"
            : percent >= 80
              ? "bg-yellow-500"
              : "bg-primary",
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
