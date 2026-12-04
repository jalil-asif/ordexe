"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import moment from "moment";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  RefreshCw,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useFeatureEnabled } from "@/hooks/use-billing";
import {
  useRemoveStoreDomain,
  useStoreDomain,
  useVerifyStoreDomain,
} from "@/hooks/use-domains";
import { usePlanLimitHandler, useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { usePlans } from "@/hooks/use-plans";
import { cheapestPlanWith } from "@/lib/subscription";
import {
  DOMAIN_STATUS,
  DOMAIN_STATUS_COLORS,
  DOMAIN_STATUS_LABELS,
  type StoreDomain,
} from "@/types/domain";
import { AddDomainForm } from "./AddDomainForm";
import { DnsRecordsTable } from "./DnsRecordsTable";

export function CustomDomainCard({ storePublicId }: { storePublicId: string }) {
  const featureEnabled = useFeatureEnabled(storePublicId, "custom-domain");
  const { data: domain, isLoading, isError } = useStoreDomain(storePublicId);
  const verify = useVerifyStoreDomain(storePublicId);
  const { mutate: verifyDomain } = verify;
  const loadedRef = useRef(false);

  // A domain pending when the page opens is checked once, quietly. Not one
  // added here: adding already checked it.
  useEffect(() => {
    if (domain === undefined || loadedRef.current) return;
    loadedRef.current = true;
    if (domain?.status === DOMAIN_STATUS.PENDING) verifyDomain(domain.publicId);
  }, [domain, verifyDomain]);

  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Custom domain</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Use a domain you own. We set up the SSL certificate for you.
            </p>
          </div>
          {domain && (
            <Badge variant={DOMAIN_STATUS_COLORS[domain.status]}>
              {DOMAIN_STATUS_LABELS[domain.status]}
            </Badge>
          )}
        </div>

        {isLoading || featureEnabled === undefined ? (
          <Skeleton className="h-24 w-full" />
        ) : isError ? (
          <p className="text-sm text-muted-foreground">
            Domain settings could not be loaded. Please refresh the page.
          </p>
        ) : domain ? (
          <ConnectedDomain storePublicId={storePublicId} domain={domain} verify={verify} />
        ) : featureEnabled ? (
          <AddDomainForm storePublicId={storePublicId} />
        ) : (
          <UpgradePrompt storePublicId={storePublicId} />
        )}
      </CardContent>
    </Card>
  );
}

function UpgradePrompt({ storePublicId }: { storePublicId: string }) {
  const showUpgrade = useUpgradePrompt(storePublicId);
  const plan = cheapestPlanWith(usePlans() ?? [], "custom-domain");
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Lock className="size-4 mt-0.5 text-muted-foreground shrink-0" />
        <p className="text-sm text-muted-foreground">
          {plan ? `Custom domains are on the ${plan.name} plan.` : "Custom domains are on paid plans."}
        </p>
      </div>
      <Button
        size="sm"
        variant="outline"
        className="shrink-0"
        onClick={() =>
          showUpgrade("Not on your plan", "Custom domain isn't included in your current plan.")
        }
      >
        <Lock className="size-3.5" />
        Connect a domain
      </Button>
    </div>
  );
}

function ConnectedDomain({
  storePublicId,
  domain,
  verify,
}: {
  storePublicId: string;
  domain: StoreDomain;
  verify: ReturnType<typeof useVerifyStoreDomain>;
}) {
  const remove = useRemoveStoreDomain(storePublicId);
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const isBusy = verify.isPending || remove.isPending;

  const handleVerify = () =>
    verify.mutate(domain.publicId, {
      onSuccess: (updated) =>
        updated.status === DOMAIN_STATUS.ACTIVE
          ? toast.success(`${updated.hostname} is connected`)
          : toast.info("Not ready yet", {
              description: updated.lastError ?? "We'll check again every 12 hours.",
            }),
      onError: (error) => {
        if (handlePlanLimit(error)) return;
        toast.error(error.message || "Could not check the domain");
      },
    });

  const handleRemove = () => {
    const warning =
      domain.status === DOMAIN_STATUS.ACTIVE
        ? `Disconnect ${domain.hostname}? Visitors will be sent to your Ordexe address instead.`
        : `Remove ${domain.hostname}?`;
    if (!confirm(warning)) return;
    remove.mutate(domain.publicId, {
      onSuccess: () => toast.success("Domain removed"),
      onError: (error) => toast.error(error.message || "Could not remove the domain"),
    });
  };

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      {domain.status !== DOMAIN_STATUS.ACTIVE && (
        <Button size="sm" onClick={handleVerify} disabled={isBusy}>
          {verify.isPending ? <Loader2 className="animate-spin" /> : <RefreshCw />}
          Check again
        </Button>
      )}
      <Button size="sm" variant="outline" onClick={handleRemove} disabled={isBusy}>
        {remove.isPending ? <Loader2 className="animate-spin" /> : <Trash2 />}
        Remove
      </Button>
    </div>
  );

  if (domain.status === DOMAIN_STATUS.ACTIVE) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2">
          <CheckCircle2 className="size-4 text-green-600 shrink-0" />
          <a
            href={`https://${domain.hostname}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-sm truncate hover:underline inline-flex items-center gap-1"
          >
            {domain.hostname}
            <ExternalLink className="size-3" />
          </a>
        </div>
        <p className="text-xs text-muted-foreground">
          Your store address now redirects here, and SSL renews automatically.
        </p>
        {actions}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-mono text-sm break-all">{domain.hostname}</p>

      {domain.status === DOMAIN_STATUS.SUSPENDED ? (
        <Alert>
          <TriangleAlert />
          <AlertTitle>Domain paused</AlertTitle>
          <AlertDescription>
            {domain.lastError ?? "Your plan no longer includes custom domains."}{" "}
            It turns back on when the store is on a plan with custom domains.{" "}
            <Link
              href={`/admin/stores/${storePublicId}/settings/billing`}
              className="underline"
            >
              See plan
            </Link>
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="space-y-2">
            <p className="text-sm font-medium">
              Add {domain.records.length > 1 ? "these records" : "this record"} at your
              domain provider (e.g. Namecheap, GoDaddy, Cloudflare):
            </p>
            <DnsRecordsTable records={domain.records} />
            {domain.isApex && (
              <p className="text-xs text-muted-foreground">
                This is a root domain. Use your provider&apos;s CNAME flattening or
                ALIAS record; plain CNAME records aren&apos;t allowed on root domains.
              </p>
            )}
          </div>

          <DomainCheckStatus domain={domain} />
        </>
      )}

      {actions}
    </div>
  );
}

function DomainCheckStatus({ domain }: { domain: StoreDomain }) {
  const failed = domain.status === DOMAIN_STATUS.FAILED;
  return (
    <Alert variant={failed ? "destructive" : "default"}>
      {failed ? <TriangleAlert /> : <Loader2 className="animate-spin" />}
      <AlertTitle>{failed ? "We couldn't verify this domain" : "Waiting for DNS"}</AlertTitle>
      <AlertDescription>
        <p>{domain.lastError ?? "DNS changes can take up to 24 hours to spread."}</p>
        {!failed && (
          <p className="mt-1">
            We check when you open this page and every 12 hours
            {domain.lastCheckedAt &&
              ` (last checked ${moment(domain.lastCheckedAt).fromNow()})`}
            .
          </p>
        )}
      </AlertDescription>
    </Alert>
  );
}
