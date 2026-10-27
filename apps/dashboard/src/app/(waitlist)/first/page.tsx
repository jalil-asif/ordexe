import { Badge } from "@ordexe/ui/components/badge";
import { Activity, BaggageClaim, Crown, UserRoundCog } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import Link from "next/link";
import { Card } from "@ordexe/ui/components/card";

export default function Home() {
  return (
    <div className="bg-subtle min-h-screen">
      <div className="border-b border-border absolute w-full top-25"></div>
      <div className="hidden lg:block border-e border-border fixed h-full w-px top-0 left-25"></div>
      <div className="hidden lg:block border-e border-border fixed h-full w-px top-0 right-25"></div>
      {/* <div className="border border-border absolute w-full bottom-25"></div> */}
      <div className="flex items-center justify-center h-25">
        <Link href="/" className="text-2xl font-semibold">
          <span className="text-3xl bg-gradient-to-b from-primary via-primary/70 to-primary bg-clip-text text-transparent">
            O
          </span>
          rdexe
        </Link>
      </div>
      <div className="text-center py-25 px-6">
        <Badge variant="outline">
          Launching this summer
          <Crown data-icon="inline-end" />
        </Badge>
        <h1 className="text-3xl font-heading md:text-5xl font-medium pt-10 mb-4">
          The Smarter Way to <br />
          Run Your Online Store
        </h1>
        <p className="max-w-lg mx-auto">
          Unify your storefront, CRM, and customer communication with
          intelligent tools designed to help you scale faster.
        </p>
        <div className="max-w-md mx-auto mt-10">
          <div className="relative h-16 rounded-full border border-border">
            <Input
              id="input-button-group"
              className="h-full border-0 rounded-full ps-6 pe-38"
              placeholder="Your Email"
            />
            <Button className="h-[calc(100%-0.5rem)] mt-1 w-36 me-1 rounded-full absolute right-0 top-0 bg-foreground hover:bg-foreground/90">
              Subscribe
            </Button>
          </div>
        </div>
      </div>
      <div className="lg:w-[calc(100%-12.5rem)] px-6 max-w-4xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-8">
          <Card className="relative overflow-visible max-sm:w-75 mx-auto w-full ring-0 px-6 pb-8 pt-12 flex items-center justify-center">
            <h2 className="text-lg font-heading font-medium mb-2 text-center">
              Unified <br /> Storefront
            </h2>
            <div className="size-12 bg-foreground rounded-full text-white flex items-center justify-center absolute -top-6">
              <BaggageClaim />
            </div>
          </Card>
          <Card className="relative overflow-visible max-sm:w-75 mx-auto w-full ring-0 px-6 pb-8 pt-12 flex items-center justify-center">
            <h2 className="text-lg font-heading font-medium mb-2 text-center">
              Customer <br /> Management
            </h2>
            <div className="size-12 bg-foreground rounded-full text-white flex items-center justify-center absolute -top-6">
              <UserRoundCog />
            </div>
          </Card>
          <Card className="relative overflow-visible max-sm:w-75 mx-auto w-full ring-0 px-6 pb-8 pt-12 flex items-center justify-center">
            <h2 className="text-lg font-heading font-medium mb-2 text-center">
              AI-Powered <br /> Conversations
            </h2>
            <div className="size-12 bg-foreground rounded-full text-white flex items-center justify-center absolute -top-6">
              <Activity />
            </div>
          </Card>
        </div>
      </div>
      <div className="border-t border-border lg:w-[calc(100%-12.5rem)] mt-25 mx-auto px-6 h-25 flex max-sm:flex-col items-center justify-center sm:justify-between text-sm text-foreground/70 text-center">
        <a
          href="mailto:support@ordexe.app"
          className="text-foreground/70 hover:text-foreground"
        >
          support@ordexe.app
        </a>
        <p>&copy; 2026 Ordexe. All rights reserved.</p>
      </div>
    </div>
  );
}
