import Link from "next/link";
import { Button } from "@ordexe/ui/components/button";
import { FileQuestion } from "lucide-react";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { formatStoreAddress } from "@ordexe/shared/lib/storefront-host";

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12 text-center">
      <Card className="w-full max-w-sm ">
        <CardContent className="flex flex-col items-center gap-6">
          <FileQuestion className="h-10 w-10 text-muted-foreground stroke-[1.5]" />
          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Page not found
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The page you are looking for doesn&apos;t exist, has been moved,
              or is currently unavailable.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Looking for a store? Store addresses look like{" "}
              <span className="font-medium text-foreground">
                {formatStoreAddress("storename")}
              </span>
              .
            </p>
          </div>
          <Button asChild className="w-full">
            <Link href="/">Return to Home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
