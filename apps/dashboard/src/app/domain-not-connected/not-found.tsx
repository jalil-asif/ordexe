import { headers } from "next/headers";
import { Globe } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { APP_URL } from "@ordexe/shared/lib/constants";
import { STOREFRONT_HEADERS } from "@ordexe/shared/lib/storefront-host";

export default async function DomainNotConnected() {
  const host = (await headers()).get(STOREFRONT_HEADERS.host) ?? "This domain";
  const appUrl = APP_URL || "/";

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12 text-center">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-6">
          <Globe className="h-10 w-10 text-muted-foreground stroke-[1.5]" />
          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground break-all">
              {host} isn&apos;t connected to a store yet
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              If this is your domain, add it in your Ordexe dashboard under
              Settings → Domain, then follow the DNS instructions shown there.
              It can take a few minutes after DNS is set.
            </p>
          </div>
          {/* Plain link: "/" on this host would come straight back here. */}
          <Button asChild className="w-full">
            <a href={appUrl}>Go to Ordexe</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
